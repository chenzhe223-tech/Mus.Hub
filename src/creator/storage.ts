import type {
  AlbumProject,
  CreatorAiSettings,
  CreatorProject,
  FlowCreditLedger,
  ProjectCategoryTag,
  ProjectHistoryRecord,
  SavedMusicWork,
  TrendReport,
  VirtualArtist,
} from './types';
import { MUSIC_RECIPES, buildMtvShots, buildVisualBible } from './presets';

const CREDITS_KEY = 'sonic_flow_credits_v2';
const PROJECT_KEY = 'sonic_creator_project_v2';
const WORKS_KEY = 'sonic_creator_works_v1';
const TRASH_KEY = 'sonic_creator_trash_v1';
const ALBUMS_KEY = 'sonic_creator_albums_v1';
const TREND_KEY = 'sonic_creator_trend_v1';
const PROJECTS_MAP_KEY = 'sonic_creator_projects_map_v1';
const ARTISTS_KEY = 'sonic_virtual_artists_v1';
const HISTORY_ARCHIVE_KEY = 'sonic_project_history_v1';

function buildArtistPortraitSvg(
  monogram: string,
  bg1: string,
  bg2: string,
  accent: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#g)"/>
    <circle cx="160" cy="128" r="56" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.45"/>
    <circle cx="160" cy="128" r="88" fill="none" stroke="${accent}" stroke-width="1" stroke-opacity="0.22"/>
    <text x="160" y="148" text-anchor="middle" font-family="Georgia, serif" font-size="62" font-weight="600" fill="${accent}">${monogram}</text>
    <text x="160" y="256" text-anchor="middle" font-family="monospace" font-size="11" letter-spacing="3" fill="${accent}" fill-opacity="0.82">DAVYLAB ARTIST LOCK</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_VIRTUAL_ARTISTS: VirtualArtist[] = [
  {
    id: 'artist_mandopop_male',
    stageName: '陆屿',
    englishName: 'LUYU',
    lane: 'mandopop-craft',
    laneLabel: '华语品质唱作 · 男声',
    gender: 'male',
    ageVibe: '26岁 · 复古学院感与松弛才子气质',
    stageBio: 'DAVYLAB 首发华语全能唱作男星，横跨华语 R&B、新中式古风弦乐与复古钢琴叙事，兼具顶流旋律记忆点与极高专辑复听度。',
    signatureGenres: ['华语复古 R&B', '东方弦乐流行', '钢琴叙事抒情', '轻说唱律动'],
    appearanceSummaryZh: '微卷中短黑发、清晰下颌线、深邃平静眼神；标志性立领剪裁长风衣或米白重磅针织衫配细银框眼镜，胶片低饱和暖光质感。',
    englishAppearanceLock:
      'Consistent 26-year-old East Asian male singer-songwriter, slightly wavy dark textured hair, sharp calm eyes, clean jawline, wearing tailored charcoal trench coat over off-white heavyweight knitwear with subtle silver-rimmed glasses, authentic 35mm Kodak Portra film grain, no CGI gloss',
    wardrobeSignature: '炭黑剪裁长风衣 / 米白高领针织 / 极简银饰',
    avatarDataUrl: buildArtistPortraitSvg('陆', '#141210', '#2b231b', '#d4a359'),
    voiceSummaryZh: '松弛富有律动感的华语男中音，主歌带慵懒贴耳咬字与轻微气声颗粒，副歌胸声扎实且转音丝滑，辨识度极强。',
    englishVoiceDna:
      'Consistent signature Mandarin male baritone-tenor vocal, relaxed rhythmic phrasing with intimate slightly husky articulation in verses, warm resonant chest-voice lift and effortless R&B falsetto ornaments in choruses, dry studio close-mic presence, zero vocal drift',
    consistencyCode: 'DL-CHAR-M01',
    debutDate: '2026-12',
    createdAt: 1765900000000,
    updatedAt: 1765900000000,
  },
  {
    id: 'artist_mandopop_female',
    stageName: '林未汐',
    englishName: 'LIN WEIXI',
    lane: 'mandopop-craft',
    laneLabel: '华语质感唱作 · 女声',
    gender: 'female',
    ageVibe: '24岁 · 倔强清澈的都市独立气质',
    stageBio: 'DAVYLAB 华语质感女声代表，以极具穿透力的清澈声线与克制气声著称，擅长都市雨夜抒情、英伦木吉他流行与细腻情绪爆发。',
    signatureGenres: ['都市治愈抒情', '英伦摇滚流行', '原声吉他民谣', '电影感慢板'],
    appearanceSummaryZh: '利落锁骨短发、灵动清澈双眸、自然淡妆；常穿雾蓝或浅卡其廓形风衣配白衬衫，自带独立唱片封面呼吸感。',
    englishAppearanceLock:
      'Consistent 24-year-old East Asian female vocalist, sleek collarbone-length dark hair, expressive clear eyes, natural understated editorial makeup, wearing oversized muted slate-beige trench coat over crisp white shirt, candid 35mm cinema still aesthetic',
    wardrobeSignature: '浅卡其廓形风衣 / 白衬衫 / 复古胶片质感',
    avatarDataUrl: buildArtistPortraitSvg('汐', '#16201f', '#283d39', '#8cb5ab'),
    voiceSummaryZh: '清亮且带细腻空气感的华语女中音，吐字极具画面感与倔强叙事张力，高音通透不刺耳，极适合长尾循环。',
    englishVoiceDna:
      'Consistent signature Mandarin female alto-soprano vocal, crystal-clear luminous tone with delicate breathy intimacy in verses and soaring emotionally resilient belt in choruses, crisp natural pronunciation, balanced studio plate reverb',
    consistencyCode: 'DL-CHAR-F02',
    debutDate: '2026-12',
    createdAt: 1765900001000,
    updatedAt: 1765900001000,
  },
  {
    id: 'artist_global_superstar',
    stageName: 'Sera Vance',
    englishName: 'SERA VANCE',
    lane: 'global-superstar',
    laneLabel: '欧美流行巨星 · 全球打榜',
    gender: 'female',
    ageVibe: '28岁 · 顶级欧美舞台气场与复古灵魂魅力',
    stageBio: '面向全球流媒体与欧美主流榜单打造的 DAVYLAB 国际巨星，融合宏大 Soul Ballad、冷艳 Dark R&B 与体育场级流行副歌张力。',
    signatureGenres: ['Arena Soul Ballad', 'Dark Alt-R&B', 'Modern Synth-Pop', 'Cinematic Pop'],
    appearanceSummaryZh: '雕塑感立体五官、深棕波浪长发、极具压场感的深酒红或曜石黑高级剪裁舞台礼服与金属耳饰，大片级明暗布光。',
    englishAppearanceLock:
      'Consistent 28-year-old international pop diva, sculpted high-fashion features, flowing espresso-brown waves, poised magnetic stage gaze, wearing architectural obsidian-black velvet structured coat with subtle brushed gold earrings, dramatic chiaroscuro 35mm cinema lighting',
    wardrobeSignature: '曜石黑雕塑剪裁礼服 / 拉丝金饰 / 高对比光影',
    avatarDataUrl: buildArtistPortraitSvg('SV', '#1c1013', '#3b1d24', '#e0a96d'),
    voiceSummaryZh: '醇厚带有磁性烟嗓颗粒的欧美灵魂女中音，低音区性感沉稳、副歌拥有震撼全场的爆发力与灵魂转音。',
    englishVoiceDna:
      'Consistent signature international female powerhouse contralto-mezzo vocal, rich smoky soul timbre with velvety dark R&B low register and monumental arena-ready belted chorus with authentic gospel-soul runs, wide 48kHz stereo master sheen',
    consistencyCode: 'DL-CHAR-G03',
    debutDate: '2026-12',
    createdAt: 1765900002000,
    updatedAt: 1765900002000,
  },
  {
    id: 'artist_viral_hit',
    stageName: 'Kiko 零点',
    englishName: 'KIKO ZERO',
    lane: 'viral-hit',
    laneLabel: '网络热歌 · 高转发流量体',
    gender: 'female',
    ageVibe: '21岁 · 鲜活都市街头与强记忆流行符号',
    stageBio: '专攻抖音、视频号、TikTok 与小红书病毒式传播的 DAVYLAB 流量制造机，前 5 秒必出抓耳钩子，高记忆度洗脑副歌与极强节奏卡点。',
    signatureGenres: ['短视频洗脑热歌', '复古 Funk-Pop', '甜酷电子流行', '高能卡点节拍'],
    appearanceSummaryZh: '极具辨识度的齐刘海层次长发、灵动街头感皮夹克或复古棒球外套配头戴式金属耳机，干净都市霓虹夜色摄影质感。',
    englishAppearanceLock:
      'Consistent 21-year-old stylish East Asian urban pop artist, distinctive layered dark hair with clean bangs, charismatic playful expression, wearing cropped vintage espresso leather jacket and retro brushed-aluminum headphones around neck, crisp night-city editorial film photography',
    wardrobeSignature: '复古短款皮夹克 / 银色头戴耳机 / 都市夜光',
    avatarDataUrl: buildArtistPortraitSvg('K0', '#181a19', '#2b241d', '#e26d3a'),
    voiceSummaryZh: '清脆极具律动与节奏弹性的甜酷流行声线，咬字明快、副歌旋律洗脑且极易引发全网翻唱与二创转发。',
    englishVoiceDna:
      'Consistent signature bright catchy modern Mandarin/bilingual pop vocal, crisp rhythmic bounce, magnetic instant-hook phrasing within first 5 seconds, playful confident tone with punchy tight compressed pop vocal mix engineered for high replayability',
    consistencyCode: 'DL-CHAR-V04',
    debutDate: '2026-12',
    createdAt: 1765900003000,
    updatedAt: 1765900003000,
  },
];

export function loadVirtualArtists(): VirtualArtist[] {
  try {
    const raw = localStorage.getItem(ARTISTS_KEY);
    if (!raw) return DEFAULT_VIRTUAL_ARTISTS;
    const parsed = JSON.parse(raw) as VirtualArtist[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_VIRTUAL_ARTISTS;
  } catch {
    return DEFAULT_VIRTUAL_ARTISTS;
  }
}

export function saveVirtualArtists(artists: VirtualArtist[]): void {
  try {
    localStorage.setItem(ARTISTS_KEY, JSON.stringify(artists.slice(0, 30)));
  } catch {
    // Ignore quota errors
  }
}

export function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getCurrentCycleMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getDaysUntilMonthReset(): number {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return Math.max(1, Math.ceil((nextMonth.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
}

export function loadCreditLedger(): FlowCreditLedger {
  const currentMonth = getCurrentCycleMonth();
  const today = getTodayDateKey();
  const fallback: FlowCreditLedger = {
    tierLabel: 'Flow Music Plus',
    monthlyLimit: 10000,
    usedCredits: 0,
    dailyBonusLimit: 50,
    dailyBonusUsed: 0,
    dailyResetDate: today,
    billingCycleMonth: currentMonth,
    songsGenerated: 0,
    videoCreditsUsed: 0,
    recentLogs: [],
  };
  try {
    const raw = localStorage.getItem(CREDITS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as FlowCreditLedger;
    if (parsed.billingCycleMonth !== currentMonth) return fallback;
    const sameDay = parsed.dailyResetDate === today;
    return {
      tierLabel: parsed.tierLabel || 'Flow Music Plus',
      monthlyLimit: parsed.monthlyLimit || 10000,
      usedCredits: Math.max(0, parsed.usedCredits || 0),
      dailyBonusLimit: parsed.dailyBonusLimit ?? 50,
      dailyBonusUsed: sameDay ? Math.max(0, parsed.dailyBonusUsed || 0) : 0,
      dailyResetDate: today,
      billingCycleMonth: currentMonth,
      songsGenerated: Math.max(0, parsed.songsGenerated || 0),
      videoCreditsUsed: Math.max(0, parsed.videoCreditsUsed || 0),
      recentLogs: Array.isArray(parsed.recentLogs) ? parsed.recentLogs.slice(0, 30) : [],
    };
  } catch {
    return fallback;
  }
}

export function saveCreditLedger(ledger: FlowCreditLedger): void {
  try {
    localStorage.setItem(CREDITS_KEY, JSON.stringify(ledger));
  } catch {
    // Ignore storage quota errors
  }
}

export function createDefaultProject(): CreatorProject {
  const recipe = MUSIC_RECIPES[0];
  const title = '雨夜微光';
  const base: CreatorProject = {
    id: `proj_${Date.now()}`,
    userIdea: recipe.sampleIdea,
    briefConfirmed: false,
    title,
    artistName: 'Davy',
    recipeId: recipe.id,
    vocalType: recipe.defaultVocal,
    tempoLevel: recipe.tempoLevel,
    songLengthMode: 'full',
    moodText: recipe.mood,
    coreImagery: '下雨傍晚独自撑伞回家，便利店暖光与湿润街灯',
    spiritNote: '带着一点潮湿的遗憾，但依然学会一个人勇敢往前走的温柔',
    lyrics: recipe.sampleLyrics,
    releaseChannel: 'mtv',
    mtvMode: 'multi-scene',
    mvTier: 'promo-teaser',
    veoQuality: '720p-master',
    workflowStatus: 'planning',
    highlightStartSec: 45,
    highlightDurationSec: 30,
    shots: buildMtvShots(recipe, 'multi-scene', '下雨傍晚独自撑伞回家', title),
    activePosterPlatform: 'wechat-greenbook',
    activeVideoPlatform: 'douyin',
    promoSlogan: '戴上耳机，把今晚留给这段 30 秒黄金副歌',
    updatedAt: Date.now(),
  };
  base.visualBible = buildVisualBible(base);
  return base;
}

export function loadCreatorProject(): CreatorProject {
  try {
    const raw = localStorage.getItem(PROJECT_KEY);
    if (!raw) return createDefaultProject();
    const parsed = JSON.parse(raw) as CreatorProject;
    if (!parsed || !parsed.id) return createDefaultProject();
    return parsed;
  } catch {
    return createDefaultProject();
  }
}

export function saveCreatorProject(project: CreatorProject): void {
  try {
    localStorage.setItem(PROJECT_KEY, JSON.stringify({ ...project, updatedAt: Date.now() }));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedWorks(): SavedMusicWork[] {
  try {
    const raw = localStorage.getItem(WORKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedMusicWork[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWorksList(works: SavedMusicWork[]): void {
  try {
    localStorage.setItem(WORKS_KEY, JSON.stringify(works));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTrashWorks(): SavedMusicWork[] {
  try {
    const raw = localStorage.getItem(TRASH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedMusicWork[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrashList(items: SavedMusicWork[]): void {
  try {
    localStorage.setItem(TRASH_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAlbums(): AlbumProject[] {
  try {
    const raw = localStorage.getItem(ALBUMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AlbumProject[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAlbums(albums: AlbumProject[]): void {
  try {
    localStorage.setItem(ALBUMS_KEY, JSON.stringify(albums.slice(0, 24)));
  } catch {
    // Ignore quota errors
  }
}

export function loadTrendReport(): TrendReport | null {
  try {
    const raw = localStorage.getItem(TREND_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TrendReport;
  } catch {
    return null;
  }
}

export function saveTrendReport(report: TrendReport): void {
  try {
    localStorage.setItem(TREND_KEY, JSON.stringify(report));
  } catch {
    // Ignore
  }
}

export function loadProjectsById(): Record<string, CreatorProject> {
  try {
    const raw = localStorage.getItem(PROJECTS_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CreatorProject>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProjectToMap(project: CreatorProject): void {
  try {
    const map = loadProjectsById();
    map[project.id] = { ...project, updatedAt: Date.now() };
    const entries = Object.entries(map)
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      .slice(0, 60);
    localStorage.setItem(PROJECTS_MAP_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore
  }
}

export function inferProjectCategory(project: CreatorProject): ProjectCategoryTag {
  if (project.sourceCategory) return project.sourceCategory;
  if (project.vocalType === 'instrumental') return 'instrumental';
  if (project.albumId) return 'album-track';
  if (project.referenceSourceNote?.includes('基因拆解') || project.referenceSourceNote?.includes('去版权')) {
    return 'dna-remix';
  }
  return 'single';
}

export function loadProjectHistory(): ProjectHistoryRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ProjectHistoryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function upsertProjectHistory(
  project: CreatorProject,
  albumTitle?: string
): ProjectHistoryRecord[] {
  const existing = loadProjectHistory();
  const prev = existing.find((item) => item.id === project.id);
  const now = Date.now();
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId);
  const record: ProjectHistoryRecord = {
    id: project.id,
    title: project.title || '未命名单曲',
    artistName: project.artistName || 'DAVYLAB',
    artistId: project.artistId,
    albumTitle: albumTitle || prev?.albumTitle,
    category: inferProjectCategory(project),
    genreLabel: project.customGenreLabel || recipe?.name || '原创流行',
    workflowStatus: project.workflowStatus || 'planning',
    createdAt: prev?.createdAt || project.createdAt || now,
    updatedAt: now,
    snapshot: { ...project, createdAt: prev?.createdAt || project.createdAt || now, updatedAt: now },
  };
  const next = [record, ...existing.filter((item) => item.id !== project.id)].slice(0, 80);
  try {
    localStorage.setItem(HISTORY_ARCHIVE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function deleteProjectHistory(id: string): ProjectHistoryRecord[] {
  const next = loadProjectHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_ARCHIVE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

const AI_SETTINGS_KEY = 'sonic_creator_ai_settings_v1';

export function loadAiSettings(): CreatorAiSettings {
  const fallback: CreatorAiSettings = {
    provider: 'deepseek',
    geminiApiKey: '',
    geminiModel: 'gemini-2.5-flash',
    deepseekApiKey: '',
    deepseekModel: 'deepseek-chat',
  };
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CreatorAiSettings>;
    return {
      provider:
        parsed.provider === 'gemini' || parsed.provider === 'deepseek' || parsed.provider === 'local'
          ? parsed.provider
          : fallback.provider,
      geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : '',
      geminiModel: parsed.geminiModel || fallback.geminiModel,
      deepseekApiKey: typeof parsed.deepseekApiKey === 'string' ? parsed.deepseekApiKey : '',
      deepseekModel: parsed.deepseekModel || fallback.deepseekModel,
    };
  } catch {
    return fallback;
  }
}

export function saveAiSettings(settings: CreatorAiSettings): void {
  try {
    localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
