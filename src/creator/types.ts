export type ReleaseChannel = 'audio-only' | 'mtv';

export type MtvMode = 'loop-ambient' | 'multi-scene';

export type TempoLevel = 'slow' | 'gentle' | 'upbeat' | 'energetic';

export type VocalType = 'female' | 'male' | 'duet' | 'instrumental';

export type PosterPlatformId = 'wechat-greenbook' | 'xiaohongshu' | 'douyin' | 'instagram';

export type VideoPlatformId =
  | 'youtube'
  | 'douyin'
  | 'wechat-channels'
  | 'tiktok'
  | 'instagram';

export type CreatorSubTab = 'workbench' | 'works' | 'trash';

export interface MusicRecipe {
  id: string;
  name: string;
  sceneTag: string;
  mood: string;
  tempoLevel: TempoLevel;
  bpm: number;
  defaultVocal: VocalType;
  englishStyleBase: string;
  visualAtmosphere: string;
  sampleIdea: string;
  sampleLyrics: string;
}

export interface QualityCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn';
  detail: string;
}

export interface IndustryScore {
  hook: number;
  lyricFit: number;
  arrangement: number;
  vocalTexture: number;
  cleanMix: number;
}

export interface AudioTake {
  id: string;
  fileName: string;
  objectUrl: string;
  sourceType: 'inbox' | 'manual';
  durationSec: number;
  scores: IndustryScore;
  issues: string[];
  customRevisionNote: string;
  isFinal: boolean;
}

export interface MtvShotItem {
  id: string;
  section: string;
  durationSec: number;
  prompt: string;
  clipFileName?: string;
  clipObjectUrl?: string;
}

export interface PosterPromptPack {
  platform: PosterPlatformId;
  label: string;
  ratio: string;
  usageTip: string;
  promptForAi: string;
}

export interface VideoPlatformPack {
  platform: VideoPlatformId;
  label: string;
  ratio: '16:9' | '9:16' | '1:1';
  title: string;
  caption: string;
  hashtags: string[];
}

export interface FlowCreditLedger {
  monthlyLimit: number;
  usedCredits: number;
  billingCycleMonth: string;
  songsGenerated: number;
}

export interface CreatorProject {
  id: string;
  userIdea: string;
  briefConfirmed: boolean;
  title: string;
  artistName: string;
  recipeId: string;
  vocalType: VocalType;
  tempoLevel: TempoLevel;
  moodText: string;
  coreImagery: string;
  spiritNote: string;
  lyrics: string;
  releaseChannel: ReleaseChannel;
  mtvMode: MtvMode;
  highlightStartSec: number;
  highlightDurationSec: number;
  shots: MtvShotItem[];
  activePosterPlatform: PosterPlatformId;
  activeVideoPlatform: VideoPlatformId;
  aiEnglishStylePrompt?: string;
  aiEngineUsed?: string;
  aiQcSummary?: AiQcSummary | null;
  aiCustomPosters?: Partial<Record<PosterPlatformId, string>>;
  updatedAt: number;
}

export interface SavedMusicWork {
  id: string;
  title: string;
  customArtist: string;
  fullCredit: string;
  recipeName: string;
  releaseChannel: ReleaseChannel;
  avgScore: number;
  audioFileName: string | null;
  audioUrl: string | null;
  projectSnapshot: CreatorProject;
  savedAt: number;
  deletedAt?: number;
}


export type AiEngineMode = 'gemini' | 'deepseek' | 'local';

export interface CreatorAiSettings {
  provider: AiEngineMode;
  geminiApiKey: string;
  geminiModel: string;
  deepseekApiKey: string;
  deepseekModel: string;
}

export interface AiQcSummary {
  passed: boolean;
  summary: string;
  suggestions: string[];
  engineLabel: string;
}
