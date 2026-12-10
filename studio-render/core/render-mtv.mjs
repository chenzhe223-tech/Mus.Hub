import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveFfmpegBin, resolveFfprobeBin } from './render-video.mjs';
import { generateDeterministicWav } from './synth-audio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function runProcess(bin, args, cwd = STUDIO_ROOT) {
  return new Promise((resolve, reject) => {
    const proc = spawn(bin, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    proc.stdout.on('data', () => {});
    proc.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${bin} exited with code ${code}\n${stderr.slice(-1200)}`));
    });
  });
}

function probeDurationSec(ffprobeBin, mediaPath) {
  return new Promise((resolve) => {
    const proc = spawn(ffprobeBin, [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      mediaPath,
    ]);
    let out = '';
    proc.stdout.on('data', (d) => {
      out += d.toString();
    });
    proc.on('close', () => {
      const val = parseFloat(out.trim());
      resolve(Number.isFinite(val) && val > 0 ? val : 0);
    });
  });
}

function formatSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const ms = msTotal % 1000;
  const sTotal = Math.floor(msTotal / 1000);
  const s = sTotal % 60;
  const mTotal = Math.floor(sTotal / 60);
  const m = mTotal % 60;
  const h = Math.floor(mTotal / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(
    2,
    '0'
  )},${String(ms).padStart(3, '0')}`;
}

function buildSrtFromLyrics(lyrics, totalDurationSec, startOffsetSec = 0) {
  const lines = String(lyrics || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('[') && !l.startsWith('('));

  if (lines.length === 0) return '';

  const usableDuration = Math.max(4, totalDurationSec - 2);
  const step = usableDuration / lines.length;

  return lines
    .map((line, i) => {
      const start = Math.max(0, startOffsetSec + i * step);
      const end = Math.max(start + 0.8, start + step - 0.15);
      return `${i + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(end)}\n${line}\n`;
    })
    .join('\n');
}

function resolveClipFiles(clipsArg) {
  if (!clipsArg) return [];
  const rawList = String(clipsArg)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const resolved = [];
  for (const item of rawList) {
    const abs = path.resolve(process.cwd(), item);
    if (!fs.existsSync(abs)) continue;
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) {
      const entries = fs
        .readdirSync(abs)
        .filter((f) => /\.(mp4|mov|webm|mkv)$/i.test(f))
        .sort()
        .map((f) => path.join(abs, f));
      resolved.push(...entries);
    } else {
      resolved.push(abs);
    }
  }
  return resolved;
}

async function renderSingleVariant({
  ffmpegBin,
  videoSource,
  audioPath,
  outPath,
  width,
  height,
  startSec,
  durationSec,
  srtRelPath,
  marginV,
}) {
  const fadeOutStart = Math.max(0.5, durationSec - 0.8);
  const scaleCrop = `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=30,format=yuv420p`;
  const vf = srtRelPath
    ? `${scaleCrop},subtitles=${srtRelPath}:force_style='FontName=Microsoft YaHei,FontSize=20,PrimaryColour=&H00F2EDE4,OutlineColour=&H0011100E,BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=${marginV}'`
    : scaleCrop;

  await runProcess(ffmpegBin, [
    '-y',
    '-stream_loop',
    '-1',
    '-i',
    videoSource,
    '-ss',
    String(startSec),
    '-t',
    String(durationSec),
    '-i',
    audioPath,
    '-t',
    String(durationSec),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-vf',
    vf,
    '-af',
    `afade=t=in:st=0:d=0.35,afade=t=out:st=${fadeOutStart}:d=0.75,loudnorm=I=-14:TP=-1.5:LRA=11`,
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-crf',
    '19',
    '-preset',
    'medium',
    '-fps_mode',
    'cfr',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-movflags',
    '+faststart',
    outPath,
  ]);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.project) {
    console.error(
      'Usage: node core/render-mtv.mjs --project <mtv-project.json> [--audio <master.wav>] [--clips <dir_or_mp4_list>] [--out-dir <dir>]'
    );
    process.exit(1);
  }

  const projectPath = path.resolve(process.cwd(), args.project);
  const project = JSON.parse(fs.readFileSync(projectPath, 'utf8'));
  const ffmpegBin = resolveFfmpegBin();
  const ffprobeBin = resolveFfprobeBin();

  const safeName = String(project.song?.title || 'sonic-mtv')
    .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
    .slice(0, 40);
  const outDir = path.resolve(
    STUDIO_ROOT,
    args['out-dir'] || path.join('out', safeName)
  );
  fs.mkdirSync(outDir, { recursive: true });

  const tmpDir = fs.mkdtempSync(path.join(STUDIO_ROOT, '.tmp-mtv-'));
  try {
    // 1. Resolve audio
    let audioPath = args.audio ? path.resolve(process.cwd(), args.audio) : null;
    if (!audioPath || !fs.existsSync(audioPath)) {
      console.log('[render-mtv] No --audio provided; generating deterministic preview WAV...');
      audioPath = path.join(tmpDir, 'preview.wav');
      generateDeterministicWav({
        outPath: audioPath,
        durationSec: Math.min(45, project.song?.durationSec || 30),
        bpm: project.song?.bpm || 88,
      });
    }
    const audioDuration = (await probeDurationSec(ffprobeBin, audioPath)) || 30;

    // 2. Resolve or concat Flow video clips
    const clips = resolveClipFiles(args.clips);
    if (clips.length === 0) {
      throw new Error(
        '未检测到 Flow 视频片段 (--clips)。纯音乐作品请使用 Studio 制片室或 node core/render-video.mjs --template templates/music-short-mv.html 零视频积分渲染。'
      );
    }

    let mergedVideo = clips[0];
    if (clips.length > 1) {
      const concatListPath = path.join(tmpDir, 'concat.txt');
      const lines = clips.map((c) => `file '${c.replace(/'/g, "'\\''")}'`).join('\n');
      fs.writeFileSync(concatListPath, lines, 'utf8');
      mergedVideo = path.join(tmpDir, 'merged.mp4');
      await runProcess(ffmpegBin, [
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        concatListPath,
        '-c:v',
        'libx264',
        '-fps_mode',
        'cfr',
        '-r',
        '30',
        '-an',
        mergedVideo,
      ]);
    }

    // 3. Prepare ASCII relative SRT path in STUDIO_ROOT (Windows FFmpeg subtitles= colon-safe)
    const srtFullText = buildSrtFromLyrics(project.song?.lyrics, audioDuration, 0);
    const srtAsciiName = `.tmp_mtv_${Date.now()}.srt`;
    const srtAbsPath = path.join(STUDIO_ROOT, srtAsciiName);
    let srtRelPath = '';
    if (srtFullText) {
      fs.writeFileSync(srtAbsPath, srtFullText, 'utf8');
      srtRelPath = srtAsciiName;
    }

    try {
      // Variant A: YouTube 16:9 Full
      const ytOut = path.join(outDir, 'youtube_16x9.mp4');
      await renderSingleVariant({
        ffmpegBin,
        videoSource: mergedVideo,
        audioPath,
        outPath: ytOut,
        width: 1920,
        height: 1080,
        startSec: 0,
        durationSec: audioDuration,
        srtRelPath,
        marginV: 48,
      });
      console.log(`[render-mtv] YouTube 16:9 -> ${ytOut}`);

      // Highlight slice window
      const sliceStart = Math.min(
        Math.max(0, project.highlightSlice?.startSec || 0),
        Math.max(0, audioDuration - 10)
      );
      const sliceDur = Math.min(
        project.highlightSlice?.durationSec || 35,
        Math.max(8, audioDuration - sliceStart)
      );

      // Highlight SRT shifted to 0
      const sliceSrtText = buildSrtFromLyrics(project.song?.lyrics, sliceDur, 0);
      if (sliceSrtText) {
        fs.writeFileSync(srtAbsPath, sliceSrtText, 'utf8');
      }

      // Variant B: Douyin & WeChat Channels 9:16 (safe bottom margin 180)
      const dyOut = path.join(outDir, 'douyin_shipinhao_9x16.mp4');
      await renderSingleVariant({
        ffmpegBin,
        videoSource: mergedVideo,
        audioPath,
        outPath: dyOut,
        width: 1080,
        height: 1920,
        startSec: sliceStart,
        durationSec: sliceDur,
        srtRelPath: sliceSrtText ? srtAsciiName : '',
        marginV: 180,
      });
      console.log(`[render-mtv] Douyin / Channels 9:16 -> ${dyOut}`);

      // Variant C: TikTok & IG Reels 9:16
      const ttOut = path.join(outDir, 'tiktok_reels_9x16.mp4');
      await renderSingleVariant({
        ffmpegBin,
        videoSource: mergedVideo,
        audioPath,
        outPath: ttOut,
        width: 1080,
        height: 1920,
        startSec: sliceStart,
        durationSec: sliceDur,
        srtRelPath: sliceSrtText ? srtAsciiName : '',
        marginV: 180,
      });
      console.log(`[render-mtv] TikTok / Reels 9:16 -> ${ttOut}`);
    } finally {
      if (fs.existsSync(srtAbsPath)) fs.rmSync(srtAbsPath, { force: true });
    }

    // 4. Write 5-platform copy file
    if (Array.isArray(project.platforms)) {
      const copyText = project.platforms
        .map(
          (p) =>
            `=== ${p.label} [${p.ratio}] ===\n标题: ${p.title}\n\n${p.caption}\n\n标签: ${(
              p.hashtags || []
            ).join(' ')}\n`
        )
        .join('\n----------------------------------------\n\n');
      const copyOut = path.join(outDir, 'platforms_copy.txt');
      fs.writeFileSync(copyOut, copyText, 'utf8');
      console.log(`[render-mtv] 5-Platform Copy -> ${copyOut}`);
    }

    console.log(`[render-mtv] All deliverables ready in ${outDir}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[render-mtv] Failed:', err.message || err);
  process.exit(1);
});
