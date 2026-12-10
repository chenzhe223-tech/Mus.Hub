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
  hook: number; // 抓耳度与记忆点
  lyricFit: number; // 词曲贴合与咬字
  arrangement: number; // 编曲层次与推进
  vocalTexture: number; // 嗓音/乐器质感
  cleanMix: number; // 整体听感与干净度
}

export interface AudioTake {
  id: string;
  fileName: string;
  objectUrl: string;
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
  updatedAt: number;
}
