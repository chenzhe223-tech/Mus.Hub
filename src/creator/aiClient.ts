import type {
  AlbumPalette,
  AlbumTrackSlot,
  ArtistBenchmarkReport,
  CreatorAiSettings,
  PosterPlatformId,
  TempoLevel,
  TrendProposal,
  VisualBible,
  VocalType,
} from './types';
import type { UiTheme } from '../types';

export interface AiPlanResult {
  title?: string;
  recipeId?: string;
  vocalType?: VocalType;
  tempoLevel?: TempoLevel;
  moodText?: string;
  coreImagery?: string;
  spiritNote?: string;
  lyrics?: string;
  englishStylePrompt?: string;
  referenceSourceNote?: string;
  userIdea?: string;
  qcReview?: {
    passed?: boolean;
    summary?: string;
    suggestions?: string[];
  };
}

export interface AiTrendResult {
  summary?: string;
  hotGenres?: string[];
  moodKeywords?: string[];
  bpmSweetSpot?: string;
  shortVideoHookRule?: string;
  proposals?: TrendProposal[];
}

export interface AiAlbumPlanResult {
  title?: string;
  subtitle?: string;
  concept?: string;
  targetAudience?: string;
  visualStyleNote?: string;
  visualBible?: VisualBible;
  tracks?: Array<Omit<AlbumTrackSlot, 'id' | 'status'>>;
}

export interface AiReviseResult {
  diagnosisZh?: string;
  revisionCommand?: string;
}

export interface AiPosterResult {
  posters?: Array<{
    platform: PosterPlatformId;
    promptForAi: string;
  }>;
}

export function getAiEngineLabel(settings: CreatorAiSettings): string {
  if (settings.provider === 'local') return '本地引擎（0 Token）';
  if (settings.provider === 'deepseek') {
    return settings.deepseekApiKey.trim() ? `DeepSeek AI（${settings.deepseekModel}）` : 'DeepSeek（未填 Key）';
  }
  return settings.geminiApiKey.trim() ? `Gemini AI（${settings.geminiModel}）` : 'Gemini（未填 Key）';
}

export interface AiFieldAssistResult {
  suggestions?: string[];
  palettes?: Array<AlbumPalette & { name: string; recommendedTheme?: UiTheme }>;
}

export interface AiArtistPersonaResult {
  stageBio?: string;
  signatureGenres?: string[];
  appearanceSummaryZh?: string;
  englishAppearanceLock?: string;
  voiceSummaryZh?: string;
  englishVoiceDna?: string;
}

export interface ArtistAlbumBenchmarkResponse {
  ok: boolean;
  source?: string;
  error?: string;
  artist?: {
    name: string;
    fans: number;
    albumCount: number;
    avatar: string;
  };
  albums?: Array<{
    id: string;
    title: string;
    releaseDate: string;
    fans: number;
    cover: string;
    recordType: string;
  }>;
  tracks?: Array<{
    id: string;
    title: string;
    artist: string;
    album: string;
    cover: string;
    rank: number;
    heatScore: number;
    durationSec: number;
    previewUrl: string | null;
    order: number;
  }>;
}

export async function fetchArtistAlbumBenchmark(
  query: string
): Promise<ArtistAlbumBenchmarkResponse> {
  try {
    const res = await fetch(
      `/api/chart/artist-albums?q=${encodeURIComponent(query.trim())}`,
      { cache: 'no-store' }
    );
    return (await res.json()) as ArtistAlbumBenchmarkResponse;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : '网络异常，无法拉取歌手专辑热度',
    };
  }
}

export async function convertArtistVoiceOnServer(
  sourceAudio: Blob,
  voiceSample: Blob,
  sourceName = 'source.mp3',
  sampleName = 'voice_ref.wav'
): Promise<{ configured: boolean; ok?: boolean; audioUrl?: string; error?: string }> {
  try {
    const form = new FormData();
    form.append('sourceAudio', sourceAudio, sourceName);
    form.append('voiceSample', voiceSample, sampleName);
    const res = await fetch('/api/artist/voice-convert', { method: 'POST', body: form });
    return (await res.json()) as {
      configured: boolean;
      ok?: boolean;
      audioUrl?: string;
      error?: string;
    };
  } catch (err) {
    return {
      configured: false,
      ok: false,
      error: err instanceof Error ? err.message : '固定声纹服务请求失败',
    };
  }
}

export type AiBenchmarkResult = Omit<ArtistBenchmarkReport, 'id' | 'generatedAt' | 'referenceArtist' | 'engineLabel'>;

export async function callCreatorAi<T>(
  action:
    | 'plan'
    | 'revise'
    | 'poster'
    | 'trend-analyze'
    | 'song-dna'
    | 'album-plan'
    | 'album-benchmark'
    | 'field-assist'
    | 'artist-persona',
  settings: CreatorAiSettings,
  payload: Record<string, unknown>
): Promise<{ ok: true; engineLabel: string; data: T } | { ok: false; error: string }> {
  if (settings.provider === 'local') {
    return { ok: false, error: '当前已选择本地引擎' };
  }

  const provider = settings.provider;
  const apiKey = provider === 'deepseek' ? settings.deepseekApiKey.trim() : settings.geminiApiKey.trim();
  const model = provider === 'deepseek' ? settings.deepseekModel : settings.geminiModel;

  if (!apiKey && provider === 'deepseek') {
    return { ok: false, error: '未填写 DeepSeek API Key，请先在右上角「AI 引擎设置」中保存' };
  }

  try {
    const res = await fetch('/api/creator/ai-refine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, provider, apiKey, model, payload }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      error?: string;
      provider?: string;
      model?: string;
      data?: T;
    };
    if (!res.ok || !json.ok || !json.data) {
      return { ok: false, error: json.error || `AI 请求失败 (${res.status})` };
    }
    const label =
      json.provider === 'deepseek'
        ? `DeepSeek AI 精修（${json.model || model}）`
        : `Gemini AI 精修（${json.model || model}）`;
    return { ok: true, engineLabel: label, data: json.data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : '网络请求异常' };
  }
}
