import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleAllApiRequests, type MusicApiEnv } from './shared/apiRouter';

const DEFAULT_INBOX_DIR = 'D:\\DAVYLAB_Sync\\Inbox';
const AUDIO_EXT_RE = /\.(mp3|wav|m4a|flac|ogg|aac)$/i;
const EXCLUDED_NAME_RE = /(poster|cover|preview|clip|snippet|30s|sample|试听|海报|封面|thumb)/i;
const LOSSLESS_EXT_RE = /\.(wav|flac)$/i;
const MIN_COMPRESSED_FULL_BYTES = 900 * 1024; // ~60s+ compressed audio
const MIN_LOSSLESS_FULL_BYTES = 3 * 1024 * 1024; // ~60s+ lossless audio

function normalizeTrackKey(fileName: string): string {
  const base = path.basename(fileName, path.extname(fileName));
  return base
    .replace(/\s*\(\d+\)\s*$/g, '')
    .replace(/(?:[_\-\s]+(?:copy|final|v\d+|take\d+|副本))+$/gi, '')
    .replace(/[\s_\-]+/g, ' ')
    .trim()
    .toLowerCase();
}

function computeAudioFingerprint(fullPath: string, size: number): string {
  const hash = crypto.createHash('sha1');
  hash.update(String(size));
  const chunkSize = Math.min(65536, size);
  const fd = fs.openSync(fullPath, 'r');
  try {
    const head = Buffer.alloc(chunkSize);
    fs.readSync(fd, head, 0, chunkSize, 0);
    hash.update(head);
    if (size > chunkSize) {
      const tail = Buffer.alloc(chunkSize);
      fs.readSync(fd, tail, 0, chunkSize, Math.max(0, size - chunkSize));
      hash.update(tail);
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex').slice(0, 16);
}
const AUDIO_MIME_MAP: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.flac': 'audio/flac',
  '.ogg': 'audio/ogg',
  '.aac': 'audio/aac',
};

function handleLocalInboxRequest(req: IncomingMessage, res: ServerResponse): boolean {
  if (!req.url || !req.url.startsWith('/api/local-inbox')) {
    return false;
  }

  const inboxDir = process.env.DAVYLAB_INBOX_DIR || DEFAULT_INBOX_DIR;
  const parsed = new URL(req.url, 'http://localhost');

  if (parsed.pathname === '/api/local-inbox') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (!fs.existsSync(inboxDir)) {
        res.statusCode = 200;
        res.end(JSON.stringify({ ok: true, inboxDir, exists: false, files: [] }));
        return true;
      }
      const mode = parsed.searchParams.get('mode') === 'all' ? 'all' : 'full';
      const entries = fs.readdirSync(inboxDir, { withFileTypes: true });
      const rawAudioFiles = entries
        .filter((d) => d.isFile() && AUDIO_EXT_RE.test(d.name) && !EXCLUDED_NAME_RE.test(d.name))
        .map((d) => {
          const fullPath = path.join(inboxDir, d.name);
          const stat = fs.statSync(fullPath);
          const minBytes = LOSSLESS_EXT_RE.test(d.name)
            ? MIN_LOSSLESS_FULL_BYTES
            : MIN_COMPRESSED_FULL_BYTES;
          const isFullSong = stat.size >= minBytes;
          return {
            name: d.name,
            title: path.basename(d.name, path.extname(d.name)),
            normalizedKey: normalizeTrackKey(d.name),
            fingerprint: computeAudioFingerprint(fullPath, stat.size),
            size: stat.size,
            mtimeMs: stat.mtimeMs,
            isFullSong,
            url: `/api/local-inbox/file?name=${encodeURIComponent(d.name)}`,
          };
        })
        .sort((a, b) => b.mtimeMs - a.mtimeMs);

      const skippedShortCount = rawAudioFiles.filter((f) => !f.isFullSong).length;
      const candidateFiles =
        mode === 'all' ? rawAudioFiles : rawAudioFiles.filter((f) => f.isFullSong);

      // Deduplicate by content fingerprint first, then by normalized track title (keep latest/largest)
      const seenFingerprints = new Set<string>();
      const seenTitleKeys = new Map<string, (typeof candidateFiles)[number]>();
      let dedupedCount = 0;

      for (const item of candidateFiles) {
        if (seenFingerprints.has(item.fingerprint)) {
          dedupedCount++;
          continue;
        }
        seenFingerprints.add(item.fingerprint);

        const prevSameTitle = seenTitleKeys.get(item.normalizedKey);
        if (prevSameTitle) {
          dedupedCount++;
          if (item.size > prevSameTitle.size) {
            seenTitleKeys.set(item.normalizedKey, item);
          }
          continue;
        }
        seenTitleKeys.set(item.normalizedKey, item);
      }

      const files = Array.from(seenTitleKeys.values()).sort((a, b) => b.mtimeMs - a.mtimeMs);

      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          dirPath: inboxDir,
          inboxDir,
          exists: true,
          mode,
          dedupedCount,
          skippedShortCount,
          files,
        })
      );
    } catch (err) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, inboxDir, error: String(err), files: [] }));
    }
    return true;
  }

  if (parsed.pathname === '/api/local-inbox/file') {
    const fileName = parsed.searchParams.get('name') || '';
    const safeName = path.basename(fileName);
    if (!safeName || safeName !== fileName || !AUDIO_EXT_RE.test(safeName)) {
      res.statusCode = 400;
      res.end('Invalid audio file name');
      return true;
    }

    const fullPath = path.join(inboxDir, safeName);
    if (!fs.existsSync(fullPath)) {
      res.statusCode = 404;
      res.end('File not found');
      return true;
    }

    const stat = fs.statSync(fullPath);
    const ext = path.extname(safeName).toLowerCase();
    const mime = AUDIO_MIME_MAP[ext] || 'application/octet-stream';
    const range = req.headers.range;

    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      const start = match ? parseInt(match[1], 10) : 0;
      const end = match && match[2] ? parseInt(match[2], 10) : stat.size - 1;
      const clampedEnd = Math.min(end, stat.size - 1);
      const chunkSize = clampedEnd - start + 1;

      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${clampedEnd}/${stat.size}`);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', String(chunkSize));
      res.setHeader('Content-Type', mime);
      fs.createReadStream(fullPath, { start, end: clampedEnd }).pipe(res);
    } else {
      res.statusCode = 200;
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Content-Type', mime);
      fs.createReadStream(fullPath).pipe(res);
    }
    return true;
  }

  return false;
}

async function readNodeRequestBody(req: IncomingMessage): Promise<Uint8Array | undefined> {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return undefined;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return chunks.length ? new Uint8Array(Buffer.concat(chunks)) : undefined;
}

/**
 * Serves the exact same /api/* endpoints (search, discover, lyrics, proxy, recognize, ai-song)
 * locally during `npm run dev` / `npm run preview` so local dev matches Cloudflare Workers 1:1.
 */
function sonicLocalApiPlugin(): Plugin {
  const attach = (middlewares: {
    use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void;
  }) => {
    middlewares.use(async (req, res, next) => {
      if (!req.url || !req.url.startsWith('/api/')) {
        next();
        return;
      }

      if (handleLocalInboxRequest(req, res)) {
        return;
      }

      try {
        const host = req.headers.host || 'localhost:5173';
        const fullUrl = `http://${host}${req.url}`;
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) {
          if (typeof v === 'string') headers.set(k, v);
          else if (Array.isArray(v)) headers.set(k, v.join(', '));
        }

        const bodyBytes = await readNodeRequestBody(req);
        const webReq = new Request(fullUrl, {
          method: req.method || 'GET',
          headers,
          body: bodyBytes ? (bodyBytes as unknown as BodyInit) : undefined,
        });

        const localEnv: MusicApiEnv = {
          APPLE_MUSIC_TOKEN: process.env.APPLE_MUSIC_TOKEN,
          MUSIC_GATEWAY_URL: process.env.MUSIC_GATEWAY_URL,
          ACR_HOST: process.env.ACR_HOST,
          ACR_ACCESS_KEY: process.env.ACR_ACCESS_KEY,
          ACR_ACCESS_SECRET: process.env.ACR_ACCESS_SECRET,
          AUDD_API_TOKEN: process.env.AUDD_API_TOKEN,
          MINIMAX_API_KEY: process.env.MINIMAX_API_KEY,
          GEMINI_API_KEY: process.env.GEMINI_API_KEY,
          VOICE_CLONE_ENDPOINT: process.env.VOICE_CLONE_ENDPOINT,
          VOICE_CLONE_SECRET: process.env.VOICE_CLONE_SECRET,
        };

        const webRes = await handleAllApiRequests(webReq, localEnv);
        if (!webRes) {
          next();
          return;
        }

        res.statusCode = webRes.status;
        webRes.headers.forEach((value, key) => {
          res.setHeader(key, value);
        });

        if (webRes.body) {
          Readable.fromWeb(webRes.body as unknown as Parameters<typeof Readable.fromWeb>[0]).pipe(
            res
          );
        } else {
          res.end();
        }
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: String(err) }));
      }
    });
  };

  return {
    name: 'sonic-local-api',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sonicLocalApiPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
