import type { UiTheme } from '../types';

export type ReleaseChannel = 'audio-only' | 'mtv';

export type ArtistTrackLane = 'mandopop-craft' | 'global-superstar' | 'viral-hit';

export type ArtistGender = 'male' | 'female' | 'androgynous';

export interface VirtualArtist {
  id: string;
  stageName: string;
  englishName: string;
  lane: ArtistTrackLane;
  laneLabel: string;
  gender: ArtistGender;
  ageVibe: string;
  stageBio: string;
  signatureGenres: string[];
  /** Character Consistency Lock (Flow Veo Ingredient #1) */
  appearanceSummaryZh: string;
  englishAppearanceLock: string;
  wardrobeSignature: string;
  avatarDataUrl: string;
  /** Voice Consistency Lock (Flow Lyria Voice DNA + Seed-VC Master Sample) */
  voiceSummaryZh: string;
  englishVoiceDna: string;
  voiceSampleName?: string;
  voiceSampleDataUrl?: string;
  consistencyCode: string;
  debutDate: string;
  createdAt: number;
  updatedAt: number;
}

export interface AlbumPalette {
  primary: string;
  secondary: string;
  surface: string;
  ink: string;
}

export interface ArtistBenchmarkReport {
  id: string;
  referenceArtist: string;
  generatedAt: number;
  engineLabel: string;
  benchmarkSummary: string;
  genreMix: Array<{ genre: string; ratioPct: number; role: string }>;
  hitFormula: string[];
  recommendedAlbum: {
    title: string;
    subtitle: string;
    concept: string;
    moodImagery: string;
    recommendedTheme: UiTheme;
    palette: AlbumPalette;
    tracks: Array<Omit<AlbumTrackSlot, 'id' | 'status'>>;
  };
}

export type MtvMode = 'loop-ambient' | 'multi-scene';

export type MvTierMode = 'loop-ambient' | 'promo-teaser' | 'highlight-mv' | 'full-narrative';

export type VeoQualityMode = '360p-draft' | '720p-master';

export type ProjectWorkflowStatus =
  | 'planning'
  | 'generating'
  | 'reviewing'
  | 'visualizing'
  | 'released';

export type WorkbenchStage = 'plan' | 'flow' | 'poster' | 'mv' | 'release';

export type TempoLevel = 'slow' | 'gentle' | 'upbeat' | 'energetic';

export type SongLengthMode = 'full' | 'demo';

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
  cameraMove?: string;
  sceneBuilderCue?: string;
  beatAnchor?: string;
  microExpressionId?: string;
  clipFileName?: string;
  clipObjectUrl?: string;
}

export interface MvDirectorConfig {
  sceneId: string;
  videoStyleId: string;
  castMode: 'solo' | 'duet-romance' | 'band-live' | 'dance-crew' | 'mirror-dual';
  coStarNote: string;
  regionStyleId: string;
  archetypeId: string;
  allureLevel: 'clean' | 'sultry' | 'fiery';
  leadMakeupWardrobe: string;
  defaultMicroExpressionId: string;
  antiAiRealismLock: boolean;
}

export type ProjectCategoryTag = 'single' | 'album-track' | 'dna-remix' | 'instrumental';

export interface ProjectHistoryRecord {
  id: string;
  title: string;
  artistName: string;
  artistId?: string;
  albumTitle?: string;
  category: ProjectCategoryTag;
  genreLabel: string;
  workflowStatus: ProjectWorkflowStatus;
  createdAt: number;
  updatedAt: number;
  snapshot: CreatorProject;
}

export interface InboxSongFile {
  name: string;
  title: string;
  normalizedKey: string;
  fingerprint: string;
  size: number;
  mtimeMs: number;
  isFullSong: boolean;
  url: string;
}

export interface VisualBible {
  artDirection: string;
  protagonistPrompt: string;
  environmentPrompt: string;
  colorAnchor: string;
  lightingStyle: string;
  cameraSignature: string;
}

export interface CreditUsageEntry {
  id: string;
  kind: 'song' | 'section-refine' | 'stem' | 'veo-draft' | 'veo-master';
  label: string;
  credits: number;
  createdAt: number;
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
  tierLabel?: string;
  monthlyLimit: number;
  usedCredits: number;
  dailyBonusLimit?: number;
  dailyBonusUsed?: number;
  dailyResetDate?: string;
  billingCycleMonth: string;
  songsGenerated: number;
  videoCreditsUsed?: number;
  recentLogs?: CreditUsageEntry[];
}

export interface AlbumTrackSlot {
  id: string;
  trackNumber: number;
  title: string;
  role: 'opener' | 'lead-single' | 'deep-cut' | 'interlude' | 'closer';
  genreLabel?: string;
  mood: string;
  bpm: number;
  recipeId: string;
  vocalType: VocalType;
  artistId?: string;
  briefIdea: string;
  hookConcept: string;
  status: ProjectWorkflowStatus;
  projectId?: string;
}

export interface AlbumProject {
  id: string;
  title: string;
  subtitle: string;
  artistName: string;
  artistId?: string;
  concept: string;
  moodImagery?: string;
  targetAudience: string;
  visualStyleNote: string;
  palette?: AlbumPalette;
  preferredTheme?: UiTheme;
  visualBible: VisualBible;
  budgetCredits: number;
  tracks: AlbumTrackSlot[];
  createdAt: number;
  updatedAt: number;
}

export interface TrendProposal {
  id: string;
  kind: 'single' | 'album';
  title: string;
  hookAngle: string;
  genre: string;
  recipeId: string;
  bpmRange: string;
  mood: string;
  targetPlatforms: string[];
  rationale: string;
  seedIdea: string;
  estimatedCredits: number;
}

export interface TrendReport {
  id: string;
  generatedAt: number;
  sourceChannels: string[];
  sampleCount: number;
  summary: string;
  hotGenres: string[];
  moodKeywords: string[];
  bpmSweetSpot: string;
  shortVideoHookRule: string;
  proposals: TrendProposal[];
  engineLabel: string;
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
  songLengthMode?: SongLengthMode;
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
  albumId?: string;
  albumTrackId?: string;
  artistId?: string;
  customGenreLabel?: string;
  digitalHumanPerformanceMode?: boolean;
  mvDirector?: MvDirectorConfig;
  sourceCategory?: ProjectCategoryTag;
  createdAt?: number;
  workflowStatus?: ProjectWorkflowStatus;
  mvTier?: MvTierMode;
  veoQuality?: VeoQualityMode;
  visualBible?: VisualBible;
  referenceSourceNote?: string;
  stemsExported?: string[];
  promoSlogan?: string;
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
