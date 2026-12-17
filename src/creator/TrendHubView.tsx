import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Copy,
  Disc3,
  Film,
  Flame,
  FolderPlus,
  Inbox,
  Layers,
  Palette,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Sliders,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import type { Song } from '../types';
import { discoverMusicCategory, type DiscoverCategoryId } from '../utils/musicSearch';
import {
  callCreatorAi,
  fetchArtistAlbumBenchmark,
  getAiEngineLabel,
  type AiAlbumPlanResult,
  type AiBenchmarkResult,
  type AiTrendResult,
  type ArtistAlbumBenchmarkResponse,
} from './aiClient';
import {
  buildVisualBible,
  computeBurnDownPlan,
  FLOW_CREDIT_RULES,
  MUSIC_RECIPES,
} from './presets';
import {
  createDefaultProject,
  getDaysUntilMonthReset,
  loadAiSettings,
  loadTrendReport,
  saveTrendReport,
} from './storage';
import type {
  AlbumProject,
  AlbumTrackSlot,
  ArtistBenchmarkReport,
  CreatorProject,
  FlowCreditLedger,
  SavedMusicWork,
  TrendProposal,
  TrendReport,
  VirtualArtist,
} from './types';

interface TrendHubViewProps {
  ledger: FlowCreditLedger;
  onUpdateLedger: (next: FlowCreditLedger) => void;
  artists: VirtualArtist[];
  albums: AlbumProject[];
  onCreateAlbum: (album: AlbumProject, openAtelier?: boolean) => void;
  onEditAlbumAtelier: (album: AlbumProject) => void;
  onDeleteAlbum: (albumId: string) => void;
  activeProject: CreatorProject;
  savedWorks: SavedMusicWork[];
  inboxCount: number;
  onRefreshInbox: () => void;
  onStartSingleFromSeed: (seed: {
    title?: string;
    userIdea: string;
    recipeId?: string;
    moodText?: string;
    referenceSourceNote?: string;
    albumId?: string;
    albumTrackId?: string;
    artistId?: string;
  }) => void;
  onOpenTrackInWorkbench: (album: AlbumProject, track: AlbumTrackSlot) => void;
  onExtractSongDna: (song: Song) => void;
  onPlaySong: (song: Song) => void;
  onGoToWorkbench: (stage?: 'plan' | 'flow' | 'poster' | 'mv' | 'release') => void;
  onGoToArtists: () => void;
  showToast: (msg: string) => void;
}

const CHART_CHANNELS: { id: DiscoverCategoryId; label: string; tag: string }[] = [
  { id: 'hot_cn', label: '华语热歌', tag: 'CN/TW' },
  { id: 'hot_global', label: '全球热榜', tag: 'GLOBAL' },
  { id: 'pop_west', label: '欧美流行', tag: 'US/UK' },
  { id: 'jpop', label: '日系都市', tag: 'JP' },
  { id: 'indie', label: '独立乐队', tag: 'INDIE' },
  { id: 'rnb_jazz', label: '爵士 R&B', tag: 'SOUL' },
];

const BENCHMARK_PRESETS = [
  { label: '华语唱作男星标杆', query: 'Jay Chou' },
  { label: '华语质感女声标杆', query: 'Stefanie Sun' },
  { label: '欧美流行天后标杆', query: 'Rihanna' },
  { label: '欧美灵魂大碟标杆', query: 'Adele' },
  { label: '全球洗脑热单标杆', query: 'Bruno Mars' },
];

const ROLE_LABELS: Record<AlbumTrackSlot['role'], string> = {
  opener: '序曲定调',
  'lead-single': '主打冲榜',
  'deep-cut': '叙事深化',
  interlude: '器乐间奏',
  closer: '治愈收官',
};

const STATUS_LABELS: Record<AlbumTrackSlot['status'], string> = {
  planning: '企划中',
  generating: '待出曲',
  reviewing: '选曲中',
  visualizing: '视听制片',
  released: '已发行',
};

function buildLocalFallbackTrendReport(
  samples: Song[],
  channels: string[],
  remainingCredits: number
): TrendReport {
  const topNames = samples
    .slice(0, 4)
    .map((s) => `《${s.title}》`)
    .join('、');
  const budgetAlbum = Math.min(680, Math.max(360, Math.round(remainingCredits * 0.07)));

  return {
    id: `trend_${Date.now()}`,
    generatedAt: Date.now(),
    sourceChannels: channels,
    sampleCount: samples.length,
    summary: `基于当前 ${channels.join(' / ')} 共 ${samples.length} 首实时在榜样本（含 ${topNames || '热榜流行单曲'}）综合研判：当下高收听与高收藏集中在「强辨识度人声叙事抒情」与「前 8 秒强律动复古流行」两条赛道，整张专辑采用跨曲风混搭比单一风格完播率高出明显层级。`,
    hotGenres: ['城市夜间 R&B', '胶片感华语抒情', '复古 City-Pop 律动', '高转发洗脑 Funk-Pop'],
    moodKeywords: ['微醺失眠', '雨夜回望', '温柔松弛', '独自远行', '高燃卡点'],
    bpmSweetSpot: '84 – 112 BPM（慢板抒情拉收藏 + 中快板律动拉转发）',
    shortVideoHookRule:
      '开场 5 秒内给足独特主奏音色或洗脑副歌第一句，搭配固定数字人歌手出镜镜头大幅提升辨识度与关注转化。',
    engineLabel: 'Sonic 本地榜单趋势引擎（0 Token）',
    proposals: [
      {
        id: `prop_single_1_${Date.now()}`,
        kind: 'single',
        title: '午夜便利店与未发送消息',
        hookAngle: '前奏雨声采样 + 电钢铺底，副歌一句反问直击深夜通勤共鸣',
        genre: '胶片感华语都市抒情 × 轻 R&B',
        recipeId: 'rainy-mandopop',
        bpmRange: '86 BPM',
        mood: '微醺克制、带光治愈',
        targetPlatforms: ['抖音', '视频号', '小红书'],
        rationale: '华语热榜夜间情绪曲目收藏率与评论率双高，极易通过固定数字人演唱 MV 破圈。',
        seedIdea:
          '凌晨一点在便利店窗边等雨停，看着玻璃上的城市霓虹倒影，把没发出去的消息唱成一首温柔释怀的都市抒情歌',
        estimatedCredits: 85,
      },
      {
        id: `prop_single_2_${Date.now()}`,
        kind: 'single',
        title: '落日高架桥的八十年代电台',
        hookAngle: '前 5 秒 Slap Bass + 合成器洗脑 Hook，强短视频卡点与高转发体质',
        genre: '复古 City-Pop × 高转发 Funk-Pop',
        recipeId: 'sunset-citypop',
        bpmRange: '110 BPM',
        mood: '松弛浪漫、黄金时刻',
        targetPlatforms: ['抖音', 'TikTok', 'YouTube'],
        rationale: '全球榜复古律动持续回潮，极适合网络热歌赛道快速起量。',
        seedIdea:
          '傍晚橘色晚霞洒在沿海高架桥，摇下车窗听见复古模拟电台响起，前五秒抓耳的洗脑律动都市单曲',
        estimatedCredits: 90,
      },
      {
        id: `prop_album_1_${Date.now()}`,
        kind: 'album',
        title: '《城市夜间频率 · VOL.01》6首跨曲风精品 EP',
        hookAngle: '抒情主打 + R&B + City-Pop + 民谣 + 器乐混搭，由同一位签约 AI 歌手统一声纹演唱',
        genre: '跨曲风精品流行（R&B / 抒情 / 复古律动 / 民谣）',
        recipeId: 'rainy-mandopop',
        bpmRange: '74 – 112 BPM',
        mood: '高收听黄金配比、电影叙事',
        targetPlatforms: ['YouTube', '视频号', '小红书', '抖音'],
        rationale: '最大化利用 Flow Plus 10,000 积分打造 AI 明星代表专辑，兼具冲榜热单与长尾复听。',
        seedIdea:
          '为签约 AI 歌手打造一张包含都市抒情、复古 R&B、City-Pop 与木吉他民谣的 6 首跨曲风精品概念 EP',
        estimatedCredits: budgetAlbum,
      },
    ],
  };
}

function buildLocalFallbackBenchmark(
  query: string,
  data: ArtistAlbumBenchmarkResponse,
  artist?: VirtualArtist | null
): ArtistBenchmarkReport {
  const refName = data.artist?.name || query;
  const topTracks = (data.tracks || []).slice(0, 6);
  const vocalFromArtist =
    artist?.gender === 'male' ? 'male' : artist?.gender === 'female' ? 'female' : 'female';

  return {
    id: `bench_${Date.now()}`,
    referenceArtist: refName,
    generatedAt: Date.now(),
    engineLabel: 'Sonic A&R 热度配方引擎（0 Token）',
    benchmarkSummary: `对标参考对象（样本共 ${topTracks.length} 首高热度曲目，榜单峰值热度 ${topTracks[0]?.heatScore || 96}/100）显示：真正高收听的个人专辑从不局限于单一风格，而是由「高记忆抒情主打」稳住长期收藏、「高律动节奏曲」打通短视频传播、再以「风格实验曲与温暖收官曲」拉满专辑艺术质感。`,
    genreMix: [
      { genre: '高共鸣抒情主打（Ballad / Soul）', ratioPct: 35, role: '建立核心粉丝黏性与高收藏复听' },
      { genre: '中快板律动热单（R&B / Funk-Pop）', ratioPct: 30, role: '承担前 8 秒短视频扩散与高转发破圈' },
      { genre: '跨界特色曲风（东方弦乐 / 复古 City-Pop）', ratioPct: 20, role: '塑造签约 AI 歌手不可替代的厂牌辨识度' },
      { genre: '极简原声 / 器乐留白（Folk / Ambient）', ratioPct: 15, role: '承接情绪转折，提升整张专辑高级完播感' },
    ],
    hitFormula: [
      '前 2 首必须放置整张专辑旋律记忆点最强的双主打（1 快 1 慢），决定听众是否收藏整专。',
      '整专跨 3~4 种互补曲风，但必须严格锁定同一位数字人歌手的固定声纹与视觉形象，形成强烈个人 IP。',
      '每首主打歌同步输出 15s 黄金副歌电影预告片 + 3:4 杂志级动态海报，实现多平台全矩阵引流。',
    ],
    recommendedAlbum: {
      title: `《频率光谱 · SPECTRUM 01》`,
      subtitle: 'MULTI-GENRE SIGNATURE ALBUM',
      concept: `吸收高收听市场黄金配比打造的 6 首跨曲风精品概念大碟（全程 100% 原创脱敏），由 ${artist?.stageName || 'DAVYLAB 签约主唱'} 统一固定声纹演绎。`,
      moodImagery: '胶片暗房暖琥珀光影与城市霓虹雨雾交织，克制、高级、充满叙事张力的唱片质感',
      recommendedTheme: 'vinyl-noir',
      palette: {
        primary: '#d4a359',
        secondary: '#4b735f',
        surface: '#141311',
        ink: '#f2ede4',
      },
      tracks: [
        {
          trackNumber: 1,
          title: '午夜序曲 · 调频开始',
          role: 'opener',
          genreLabel: '电影感氛围序曲',
          recipeId: 'midnight-lofi',
          mood: '克制铺陈、磁带呼吸',
          bpm: 78,
          vocalType: 'instrumental',
          artistId: artist?.id,
          briefIdea: '用模拟黑胶底噪与标志性钢琴四音动机开启整张专辑世界观',
          hookConcept: '极具辨识度的 4 小节器乐签名动机',
        },
        {
          trackNumber: 2,
          title: '雨停在第三盏红灯',
          role: 'lead-single',
          genreLabel: '高共鸣都市抒情主打',
          recipeId: 'rainy-mandopop',
          mood: '情绪张力、强记忆副歌',
          bpm: 84,
          vocalType: vocalFromArtist,
          artistId: artist?.id,
          briefIdea: '第一核心抒情主打，细腻生活细节铺陈至副歌情绪大释放',
          hookConcept: '副歌首句大跨度记忆点旋律，极高收藏复听率',
        },
        {
          trackNumber: 3,
          title: '零点霓虹电台',
          role: 'lead-single',
          genreLabel: '高转发复古 Funk-Pop',
          recipeId: 'sunset-citypop',
          mood: '洗脑律动、自由松弛',
          bpm: 112,
          vocalType: vocalFromArtist,
          artistId: artist?.id,
          briefIdea: '第二节奏主打，前 5 秒贝斯与鼓点同步切入，专为高转发短视频传播设计',
          hookConcept: '强节奏洗脑叠词 Hook，天然适配卡点剪辑',
        },
        {
          trackNumber: 4,
          title: '青石巷与慢胶片',
          role: 'deep-cut',
          genreLabel: '新中式弦乐 × 现代 R&B',
          recipeId: 'guofeng-mist',
          mood: '东方雅韵、丝滑转音',
          bpm: 90,
          vocalType: vocalFromArtist,
          artistId: artist?.id,
          briefIdea: '将东方古筝/笛韵与现代低频 R&B 鼓组跨界融合，拉满个人风格壁垒',
          hookConcept: '丝滑 R&B 转音配东方五声调式记忆点',
        },
        {
          trackNumber: 5,
          title: '公路尽头的木吉他信',
          role: 'deep-cut',
          genreLabel: '原声独立民谣',
          recipeId: 'travel-folk',
          mood: '温暖通透、贴耳叙事',
          bpm: 96,
          vocalType: vocalFromArtist,
          artistId: artist?.id,
          briefIdea: '褪去华丽电子编曲，以纯净木吉他展现歌手真实声纹魅力',
          hookConcept: '清澈贴耳人声与自然大合唱副歌',
        },
        {
          trackNumber: 6,
          title: '天亮前留给自己的灯',
          role: 'closer',
          genreLabel: '灵魂钢琴慢板收官',
          recipeId: 'rainy-mandopop',
          mood: '深邃治愈、余韵悠长',
          bpm: 74,
          vocalType: vocalFromArtist,
          artistId: artist?.id,
          briefIdea: '呼应第一首序曲动机，温柔收束整张专辑的情绪弧线',
          hookConcept: '渐弱钢琴与标志性尾音颤音留白',
        },
      ],
    },
  };
}

function buildLocalFallbackAlbum(
  themeText: string,
  trackCount: number,
  artist?: VirtualArtist | null,
  fallbackArtistName = 'Davy'
): AlbumProject {
  const cleanTitle = themeText.trim().slice(0, 14) || '深夜频率 Vol.01';
  const count = Math.min(10, Math.max(4, trackCount));
  const vocalFromArtist =
    artist?.gender === 'male' ? 'male' : artist?.gender === 'female' ? 'female' : 'female';
  const templates: Array<Omit<AlbumTrackSlot, 'id' | 'status' | 'trackNumber'>> = [
    {
      title: `${cleanTitle} · 序幕`,
      role: 'opener',
      genreLabel: '电影感氛围序曲',
      mood: '沉静铺陈、电影开场',
      bpm: 80,
      recipeId: 'midnight-lofi',
      vocalType: 'instrumental',
      artistId: artist?.id,
      briefIdea: `围绕「${themeText}」的器乐开场序曲，用胶片质感建立整张专辑世界观`,
      hookConcept: '标志性钢琴/合成器四音动机贯穿全专',
    },
    {
      title: '玻璃窗上的霓虹倒影',
      role: 'lead-single',
      genreLabel: '高共鸣都市抒情主打',
      mood: '情绪张力、强记忆副歌',
      bpm: 86,
      recipeId: 'rainy-mandopop',
      vocalType: vocalFromArtist,
      artistId: artist?.id,
      briefIdea: `第一主打，聚焦「${themeText}」最直击人心的情感瞬间，打造 30 秒必存副歌`,
      hookConcept: '副歌首句大跳进旋律 + 弦乐铺底推高记忆点',
    },
    {
      title: '黄金时刻高架桥',
      role: 'lead-single',
      genreLabel: '高转发复古 City-Pop',
      mood: '复古律动、松弛浪漫',
      bpm: 108,
      recipeId: 'sunset-citypop',
      vocalType: vocalFromArtist,
      artistId: artist?.id,
      briefIdea: `节奏主打，以轻快洗脑律动表现「${themeText}」中的自由与释放`,
      hookConcept: '前 5 秒贝斯与鼓点同步切入，强短视频卡点属性',
    },
    {
      title: '烟雨与低频鼓点',
      role: 'deep-cut',
      genreLabel: '跨界东方 R&B',
      mood: '微醺雅致、丝滑律动',
      bpm: 92,
      recipeId: 'guofeng-mist',
      vocalType: vocalFromArtist,
      artistId: artist?.id,
      briefIdea: `跨曲风实验佳作，将东方意象与现代都市 R&B 完美融合`,
      hookConcept: '极具辨识度的音色反差与丝滑转音',
    },
    {
      title: '未寄出的手写明信片',
      role: 'deep-cut',
      genreLabel: '原声独立民谣',
      mood: '私密叙事、原声质感',
      bpm: 88,
      recipeId: 'travel-folk',
      vocalType: vocalFromArtist,
      artistId: artist?.id,
      briefIdea: `以极简木吉他和贴耳叙事展开「${themeText}」背后细腻回忆`,
      hookConcept: '干净原声吉他分解和弦与自然呼吸感唱腔',
    },
    {
      title: '天亮前与自己和解',
      role: 'closer',
      genreLabel: '治愈钢琴慢板收官',
      mood: '余韵治愈、温暖落幕',
      bpm: 76,
      recipeId: 'rainy-mandopop',
      vocalType: vocalFromArtist,
      artistId: artist?.id,
      briefIdea: `专辑收官曲，回应开场主题「${themeText}」，留下克制而长久的回味`,
      hookConcept: '尾奏重现序曲主旋律动机，完成整专闭环',
    },
  ];

  const tracks: AlbumTrackSlot[] = Array.from({ length: count }).map((_, idx) => {
    const base = templates[idx % templates.length];
    const suffix = idx >= templates.length ? ` Pt.${idx + 1}` : '';
    return {
      ...base,
      id: `trk_${Date.now()}_${idx + 1}`,
      trackNumber: idx + 1,
      title: `${base.title}${suffix}`,
      status: 'planning',
    };
  });

  const dummyProj = createDefaultProject();
  dummyProj.title = cleanTitle;
  dummyProj.coreImagery = themeText;

  return {
    id: `alb_${Date.now()}`,
    title: cleanTitle.startsWith('《') ? cleanTitle : `《${cleanTitle}》`,
    subtitle: 'DAVYLAB MULTI-GENRE EDITION',
    artistName: artist?.stageName || fallbackArtistName,
    artistId: artist?.id,
    concept: `以「${themeText}」为母题构建的 ${count} 首跨曲风概念大碟，固定由 ${artist?.stageName || fallbackArtistName} 一致声纹演绎。`,
    moodImagery: '35mm 电影胶片颗粒、低饱和暖琥珀与深炭影调、统一构图留白',
    targetAudience: '流媒体深度听众 / 短视频氛围音乐受众 / 独立音乐收藏者',
    visualStyleNote: '35mm 电影胶片颗粒、低饱和暖琥珀与深炭影调、统一构图留白',
    palette: { primary: '#d4a359', secondary: '#4b735f', surface: '#141311', ink: '#f2ede4' },
    preferredTheme: 'vinyl-noir',
    visualBible: buildVisualBible(dummyProj, artist),
    budgetCredits: count * 75,
    tracks,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export const TrendHubView: React.FC<TrendHubViewProps> = ({
  ledger,
  onUpdateLedger,
  artists,
  albums,
  onCreateAlbum,
  onEditAlbumAtelier,
  onDeleteAlbum,
  activeProject,
  savedWorks,
  inboxCount,
  onRefreshInbox,
  onStartSingleFromSeed,
  onOpenTrackInWorkbench,
  onExtractSongDna,
  onPlaySong,
  onGoToWorkbench,
  onGoToArtists,
  showToast,
}) => {
  // Focused view state: 'dashboard' | 'trend-detail' | 'benchmark'
  const [hubSubView, setHubSubView] = useState<'dashboard' | 'trend-detail' | 'benchmark'>('dashboard');

  const [selectedChannels, setSelectedChannels] = useState<DiscoverCategoryId[]>([
    'hot_cn',
    'hot_global',
    'pop_west',
  ]);
  const [chartSongs, setChartSongs] = useState<Song[]>([]);
  const [loadingCharts, setLoadingCharts] = useState(false);
  const [analyzingTrend, setAnalyzingTrend] = useState(false);
  const [trendReport, setTrendReport] = useState<TrendReport | null>(() => loadTrendReport());

  // A&R Artist Album Benchmark state
  const [benchQuery, setBenchQuery] = useState('');
  const [benchLoading, setBenchLoading] = useState(false);
  const [benchData, setBenchData] = useState<ArtistAlbumBenchmarkResponse | null>(null);
  const [benchAnalyzing, setBenchAnalyzing] = useState(false);
  const [benchReport, setBenchReport] = useState<ArtistBenchmarkReport | null>(null);
  const [selectedArtistIdForAlbum, setSelectedArtistIdForAlbum] = useState<string>(
    () => artists[0]?.id || ''
  );

  // Quick album composer
  const [albumComposerOpen, setAlbumComposerOpen] = useState(false);
  const [albumIdea, setAlbumIdea] = useState('');
  const [albumTrackCount, setAlbumTrackCount] = useState(6);
  const [creatingAlbum, setCreatingAlbum] = useState(false);
  const [expandedAlbumId, setExpandedAlbumId] = useState<string | null>(() => albums[0]?.id || null);

  const [editingLedger, setEditingLedger] = useState(false);
  const [usedInput, setUsedInput] = useState(String(ledger.usedCredits));

  const daysLeft = getDaysUntilMonthReset();
  const burn = useMemo(() => computeBurnDownPlan(ledger, daysLeft), [ledger, daysLeft]);

  // Esc key returns to main dashboard from focused analysis views
  useEffect(() => {
    if (hubSubView === 'dashboard') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHubSubView('dashboard');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hubSubView]);

  const fetchCharts = useCallback(async (channels: DiscoverCategoryId[]) => {
    setLoadingCharts(true);
    try {
      const results = await Promise.all(
        channels.slice(0, 3).map((ch) => discoverMusicCategory(ch).catch(() => [] as Song[]))
      );
      const merged: Song[] = [];
      const seen = new Set<string>();
      for (const list of results) {
        for (const s of list.slice(0, 8)) {
          const key = `${s.title.toLowerCase()}-${s.artist.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(s);
          }
        }
      }
      setChartSongs(merged.slice(0, 18));
      return merged.slice(0, 18);
    } finally {
      setLoadingCharts(false);
    }
  }, []);

  useEffect(() => {
    void fetchCharts(selectedChannels);
  }, []);

  const handleToggleChannel = (id: DiscoverCategoryId) => {
    setSelectedChannels((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev.slice(-2), id];
    });
  };

  const handleRunTrendAnalysis = async () => {
    setAnalyzingTrend(true);
    try {
      const latestSongs = await fetchCharts(selectedChannels);
      const channelNames = selectedChannels.map(
        (id) => CHART_CHANNELS.find((c) => c.id === id)?.label || id
      );
      const aiSettings = loadAiSettings();
      const samplePayload = latestSongs.slice(0, 14).map((s) => ({
        title: s.title,
        artist: s.artist,
        album: s.album,
        bpm: s.bpm,
      }));

      const aiRes = await callCreatorAi<AiTrendResult>('trend-analyze', aiSettings, {
        channels: channelNames,
        samples: samplePayload,
        remainingMonthlyCredits: burn.monthlyRemaining,
        tier: 'Flow Music Plus (10,000/month)',
      });

      let report: TrendReport;
      if (aiRes.ok && aiRes.data && aiRes.data.summary) {
        const fallback = buildLocalFallbackTrendReport(latestSongs, channelNames, burn.monthlyRemaining);
        report = {
          id: `trend_${Date.now()}`,
          generatedAt: Date.now(),
          sourceChannels: channelNames,
          sampleCount: latestSongs.length,
          summary: aiRes.data.summary,
          hotGenres: aiRes.data.hotGenres?.length ? aiRes.data.hotGenres : fallback.hotGenres,
          moodKeywords: aiRes.data.moodKeywords?.length
            ? aiRes.data.moodKeywords
            : fallback.moodKeywords,
          bpmSweetSpot: aiRes.data.bpmSweetSpot || fallback.bpmSweetSpot,
          shortVideoHookRule: aiRes.data.shortVideoHookRule || fallback.shortVideoHookRule,
          proposals:
            aiRes.data.proposals && aiRes.data.proposals.length > 0
              ? aiRes.data.proposals
              : fallback.proposals,
          engineLabel: aiRes.engineLabel,
        };
      } else {
        report = buildLocalFallbackTrendReport(latestSongs, channelNames, burn.monthlyRemaining);
      }

      setTrendReport(report);
      saveTrendReport(report);
      setHubSubView('trend-detail');
      showToast(`趋势研判已生成（${report.engineLabel}），点击左上角可随时返回主界面`);
    } finally {
      setAnalyzingTrend(false);
    }
  };

  const handleSearchBenchmarkArtist = async (customQuery?: string) => {
    const q = (customQuery ?? benchQuery).trim();
    if (!q) {
      showToast('请输入要分析的标杆歌手名（如 周杰伦 / 孙燕姿 / Rihanna / Adele）');
      return;
    }
    setBenchQuery(q);
    setBenchLoading(true);
    setBenchReport(null);
    setHubSubView('benchmark');
    try {
      const data = await fetchArtistAlbumBenchmark(q);
      if (!data.ok || !data.tracks?.length) {
        showToast(data.error || '未拉取到该歌手的公开专辑热度数据，可尝试英文名检索');
        return;
      }
      setBenchData(data);
    } finally {
      setBenchLoading(false);
    }
  };

  const handleAnalyzeBenchmarkRecipe = async () => {
    if (!benchData || !benchData.tracks?.length) return;
    setBenchAnalyzing(true);
    const targetArtist = artists.find((a) => a.id === selectedArtistIdForAlbum) || artists[0] || null;
    try {
      const settings = loadAiSettings();
      const aiRes = await callCreatorAi<AiBenchmarkResult>('album-benchmark', settings, {
        referenceArtist: benchData.artist?.name || benchQuery,
        fans: benchData.artist?.fans || 0,
        albums: (benchData.albums || []).slice(0, 5),
        topTracksWithHeat: benchData.tracks.slice(0, 12).map((t) => ({
          title: t.title,
          album: t.album,
          heatScore: t.heatScore,
          rank: t.rank,
        })),
        targetVirtualArtist: targetArtist
          ? {
              stageName: targetArtist.stageName,
              lane: targetArtist.laneLabel,
              gender: targetArtist.gender,
              genres: targetArtist.signatureGenres,
            }
          : null,
      });

      if (aiRes.ok && aiRes.data && aiRes.data.recommendedAlbum) {
        setBenchReport({
          id: `bench_${Date.now()}`,
          referenceArtist: benchData.artist?.name || benchQuery,
          generatedAt: Date.now(),
          engineLabel: aiRes.engineLabel,
          benchmarkSummary: aiRes.data.benchmarkSummary,
          genreMix: aiRes.data.genreMix || [],
          hitFormula: aiRes.data.hitFormula || [],
          recommendedAlbum: aiRes.data.recommendedAlbum,
        });
        showToast(`已由 ${aiRes.engineLabel} 拆解出跨曲风精品专辑配方`);
      } else {
        const local = buildLocalFallbackBenchmark(benchQuery, benchData, targetArtist);
        setBenchReport(local);
        showToast(`已生成跨曲风精品专辑配方（${local.engineLabel}）`);
      }
    } finally {
      setBenchAnalyzing(false);
    }
  };

  const handleAdoptBenchmarkAlbum = () => {
    if (!benchReport) return;
    const rec = benchReport.recommendedAlbum;
    const targetArtist = artists.find((a) => a.id === selectedArtistIdForAlbum) || artists[0] || null;
    const dummy = createDefaultProject();
    dummy.title = rec.title;
    dummy.coreImagery = rec.moodImagery || rec.concept;

    const album: AlbumProject = {
      id: `alb_${Date.now()}`,
      title: rec.title,
      subtitle: rec.subtitle || 'A&R BENCHMARK EDITION',
      artistName: targetArtist?.stageName || activeProject.artistName || 'Davy',
      artistId: targetArtist?.id,
      concept: rec.concept,
      moodImagery: rec.moodImagery,
      targetAudience: `对标高收听受众矩阵 · ${targetArtist?.laneLabel || '精品流行'}`,
      visualStyleNote: rec.moodImagery,
      palette: rec.palette,
      preferredTheme: rec.recommendedTheme || 'vinyl-noir',
      visualBible: buildVisualBible(dummy, targetArtist),
      budgetCredits: (rec.tracks?.length || 6) * 80,
      tracks: (rec.tracks || []).map((t, idx) => ({
        ...t,
        id: `trk_${Date.now()}_${idx + 1}`,
        trackNumber: t.trackNumber || idx + 1,
        artistId: targetArtist?.id,
        status: 'planning',
      })),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    onCreateAlbum(album, true);
    setHubSubView('dashboard');
    setExpandedAlbumId(album.id);
    showToast(`已将精品跨曲风专辑《${album.title}》导入专辑工作室，可继续自由定制`);
  };

  const handleGenerateAlbum = async (customIdea?: string, customCount?: number) => {
    const idea = (customIdea ?? albumIdea).trim();
    if (!idea) {
      showToast('请先输入专辑概念主题');
      return;
    }
    const count = customCount ?? albumTrackCount;
    const targetArtist = artists.find((a) => a.id === selectedArtistIdForAlbum) || artists[0] || null;
    setCreatingAlbum(true);
    try {
      const aiSettings = loadAiSettings();
      const aiRes = await callCreatorAi<AiAlbumPlanResult>('album-plan', aiSettings, {
        theme: idea,
        trackCount: count,
        artistName: targetArtist?.stageName || activeProject.artistName || 'Davy',
        artistLane: targetArtist?.laneLabel || '',
        multiGenreRequired: true,
        remainingCredits: burn.monthlyRemaining,
      });

      let created: AlbumProject;
      if (aiRes.ok && aiRes.data && Array.isArray(aiRes.data.tracks) && aiRes.data.tracks.length > 0) {
        const fallback = buildLocalFallbackAlbum(idea, count, targetArtist, activeProject.artistName);
        created = {
          id: `alb_${Date.now()}`,
          title: aiRes.data.title || fallback.title,
          subtitle: aiRes.data.subtitle || fallback.subtitle,
          artistName: targetArtist?.stageName || activeProject.artistName || 'Davy',
          artistId: targetArtist?.id,
          concept: aiRes.data.concept || fallback.concept,
          moodImagery: aiRes.data.visualStyleNote || fallback.moodImagery,
          targetAudience: aiRes.data.targetAudience || fallback.targetAudience,
          visualStyleNote: aiRes.data.visualStyleNote || fallback.visualStyleNote,
          palette: fallback.palette,
          preferredTheme: fallback.preferredTheme,
          visualBible: aiRes.data.visualBible || fallback.visualBible,
          budgetCredits: aiRes.data.tracks.length * 80,
          tracks: aiRes.data.tracks.map((t, idx) => ({
            ...t,
            id: `trk_${Date.now()}_${idx + 1}`,
            trackNumber: t.trackNumber || idx + 1,
            role: t.role || 'deep-cut',
            recipeId: t.recipeId || MUSIC_RECIPES[0].id,
            vocalType: t.vocalType || (targetArtist?.gender === 'male' ? 'male' : 'female'),
            artistId: targetArtist?.id,
            status: 'planning',
          })),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
      } else {
        created = buildLocalFallbackAlbum(idea, count, targetArtist, activeProject.artistName);
      }

      onCreateAlbum(created, true);
      setExpandedAlbumId(created.id);
      setAlbumComposerOpen(false);
      setAlbumIdea('');
      setHubSubView('dashboard');
      showToast(`专辑《${created.title}》已建立，已自动打开全要素工作室供精细自定义`);
    } finally {
      setCreatingAlbum(false);
    }
  };

  const handleLaunchProposal = (prop: TrendProposal) => {
    const targetArtist = artists.find((a) => a.id === selectedArtistIdForAlbum) || artists[0] || null;
    if (prop.kind === 'album') {
      setAlbumIdea(prop.seedIdea);
      void handleGenerateAlbum(prop.seedIdea, 6);
      return;
    }
    onStartSingleFromSeed({
      title: prop.title,
      userIdea: prop.seedIdea,
      recipeId: prop.recipeId,
      moodText: prop.mood,
      artistId: targetArtist?.id,
      referenceSourceNote: `流行趋势洞察：${prop.genre} · ${prop.bpmRange} · ${prop.hookAngle}`,
    });
  };

  const handleQuickLogCredits = (
    kind: 'song' | 'section-refine' | 'veo-master',
    credits: number,
    label: string
  ) => {
    const dailyBonusRemaining = Math.max(
      0,
      (ledger.dailyBonusLimit ?? 50) - (ledger.dailyBonusUsed ?? 0)
    );
    const takeFromDaily = Math.min(dailyBonusRemaining, credits);
    const takeFromMonthly = Math.max(0, credits - takeFromDaily);

    const next: FlowCreditLedger = {
      ...ledger,
      dailyBonusUsed: (ledger.dailyBonusUsed ?? 0) + takeFromDaily,
      usedCredits: Math.min(ledger.monthlyLimit, ledger.usedCredits + takeFromMonthly),
      songsGenerated: ledger.songsGenerated + (kind === 'song' ? 1 : 0),
      videoCreditsUsed: (ledger.videoCreditsUsed ?? 0) + (kind === 'veo-master' ? credits : 0),
      recentLogs: [
        { id: `log_${Date.now()}`, kind, label, credits, createdAt: Date.now() },
        ...(ledger.recentLogs || []),
      ].slice(0, 25),
    };
    onUpdateLedger(next);
    showToast(`已登记消耗 -${credits} 积分（${label}）`);
  };

  const handleCopyAlbumQueue = async (album: AlbumProject) => {
    const boundArtist = artists.find((a) => a.id === album.artistId);
    const text = [
      `=== DAVYLAB 专辑批量生产队列：${album.title} (${album.tracks.length} Tracks) ===`,
      `主唱：${boundArtist ? `${boundArtist.stageName} (${boundArtist.consistencyCode})` : album.artistName} · Produced by DAVYLAB`,
      `主题概念：${album.concept}`,
      `固定角色锁 (Ingredient #1)：${album.visualBible.protagonistPrompt}`,
      `场景母版 (Ingredient #2)：${album.visualBible.environmentPrompt}`,
      '',
      ...album.tracks.map(
        (t) =>
          `[Track ${String(t.trackNumber).padStart(2, '0')} · ${ROLE_LABELS[t.role]} · ${t.genreLabel || t.recipeId}] 《${t.title}》 (${t.bpm} BPM)\n` +
          `创意：${t.briefIdea}\nHook：${t.hookConcept}`
      ),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制《${album.title}》全专生产队列`);
    } catch {
      showToast('复制失败，请手动复制');
    }
  };

  // =========================================================================
  // FOCUSED SUB-VIEW A: AI Trend Detail Report (with prominent Back button!)
  // =========================================================================
  if (hubSubView === 'trend-detail' && trendReport) {
    return (
      <div className="space-y-5">
        <div className="hi-fi-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHubSubView('dashboard')}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回总控主界面</span>
            </button>
            <div>
              <div className="font-tech text-[10px] uppercase tracking-wider text-[var(--accent)]">
                AI TREND INTELLIGENCE REPORT · 按 ESC 可返回
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">
                数据源：{trendReport.sourceChannels.join(' + ')}（{trendReport.sampleCount} 首实时样本）· {trendReport.engineLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedArtistIdForAlbum}
              onChange={(e) => setSelectedArtistIdForAlbum(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
              title="立项时默认指派给哪位签约 AI 歌手"
            >
              {artists.map((a) => (
                <option key={a.id} value={a.id}>
                  指派主唱：{a.stageName}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={analyzingTrend}
              onClick={() => void handleRunTrendAnalysis()}
              className="tactile-key px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
            >
              {analyzingTrend ? '刷新中...' : '重新研判'}
            </button>
          </div>
        </div>

        <section className="hi-fi-stage rounded-2xl p-6 space-y-5">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
            当下全网流行趋势深度研判
          </h2>
          <p className="text-sm leading-relaxed text-[var(--ink-primary)]">{trendReport.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)]">
              <div className="font-tech text-[10px] uppercase text-[var(--accent)]">BPM 黄金区间</div>
              <div className="text-sm font-medium text-[var(--ink-primary)] mt-1">
                {trendReport.bpmSweetSpot}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)]">
              <div className="font-tech text-[10px] uppercase text-[var(--accent)]">
                短视频前 8 秒留存与转发法则
              </div>
              <div className="text-xs leading-relaxed text-[var(--ink-primary)] mt-1">
                {trendReport.shortVideoHookRule}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {trendReport.hotGenres.map((g) => (
              <span
                key={g}
                className="px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
              >
                {g}
              </span>
            ))}
            {trendReport.moodKeywords.map((m) => (
              <span
                key={m}
                className="px-2.5 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-xs text-[var(--ink-secondary)]"
              >
                # {m}
              </span>
            ))}
          </div>

          <div className="space-y-3 pt-4 border-t border-[var(--line-subtle)]">
            <div className="font-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              可直接立项的原创爆款提案（单曲 / 跨曲风专辑）
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {trendReport.proposals.map((prop) => (
                <div
                  key={prop.id}
                  className="rounded-xl border border-[var(--line-strong)] bg-[var(--bg-panel)] p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-tech text-[9px] uppercase px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                        {prop.kind === 'album' ? 'MULTI-GENRE ALBUM' : 'HIT SINGLE'}
                      </span>
                      <span className="font-tech text-[10px] text-[var(--ink-muted)]">
                        ~{prop.estimatedCredits} 分
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
                      {prop.title}
                    </h3>
                    <div className="text-[11px] text-[var(--accent)]">
                      {prop.genre} · {prop.bpmRange}
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {prop.hookAngle}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                      {prop.rationale}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLaunchProposal(prop)}
                    className="tactile-key w-full py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
                  >
                    {prop.kind === 'album' ? '一键建专辑并进入精编' : '立即立项此单曲'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // FOCUSED SUB-VIEW B: Artist Album Popularity & Cross-Genre A&R Benchmark
  // =========================================================================
  if (hubSubView === 'benchmark') {
    return (
      <div className="space-y-5">
        <div className="hi-fi-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHubSubView('dashboard')}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回总控主界面</span>
            </button>
            <div>
              <div className="font-tech text-[10px] uppercase tracking-wider text-[var(--accent)]">
                A&R ALBUM POPULARITY & CROSS-GENRE BENCHMARK
              </div>
            </div>
          </div>

          <select
            value={selectedArtistIdForAlbum}
            onChange={(e) => setSelectedArtistIdForAlbum(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
          >
            {artists.map((a) => (
              <option key={a.id} value={a.id}>
                目标签约主唱：{a.stageName} ({a.laneLabel})
              </option>
            ))}
          </select>
        </div>

        {/* Search & Track Lane Benchmark Presets */}
        <section className="hi-fi-panel rounded-2xl p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={benchQuery}
                onChange={(e) => setBenchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && void handleSearchBenchmarkArtist()}
                placeholder="输入任意高收听参考歌手（如 Jay Chou / Stefanie Sun / Rihanna / Adele / 周杰伦 / 孙燕姿）..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs sm:text-sm text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <button
              type="button"
              disabled={benchLoading}
              onClick={() => void handleSearchBenchmarkArtist()}
              className="tactile-key px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold shrink-0 disabled:opacity-50"
            >
              {benchLoading ? '拉取榜单热度...' : '拉取专辑与收听热度'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--ink-muted)] mr-1">三大赛道标杆快查：</span>
            {BENCHMARK_PRESETS.map((p) => (
              <button
                key={p.query}
                type="button"
                onClick={() => void handleSearchBenchmarkArtist(p.query)}
                className="px-2.5 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--accent)] transition"
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {/* Benchmark Data + AI Cross-Genre Formula */}
        {benchData?.ok && benchData.tracks && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left 6 cols: Real Listener Heat & Representative Albums */}
            <section className="xl:col-span-6 hi-fi-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--line-subtle)]">
                <div className="flex items-center gap-3 min-w-0">
                  {benchData.artist?.avatar && (
                    <img
                      src={benchData.artist.avatar}
                      alt={benchData.artist.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[var(--line-strong)] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-editorial text-lg font-semibold text-[var(--ink-primary)] truncate">
                      {benchData.artist?.name}
                    </div>
                    <div className="font-tech text-[10px] text-[var(--ink-muted)]">
                      流媒体关注度 {(benchData.artist?.fans || 0).toLocaleString()} · 代表专辑 {benchData.albums?.length || 0} 张
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={benchAnalyzing}
                  onClick={() => void handleAnalyzeBenchmarkRecipe()}
                  className="tactile-key px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold shrink-0 disabled:opacity-55"
                >
                  {benchAnalyzing ? 'AI 拆解配方中...' : 'AI 拆解跨曲风精品配方'}
                </button>
              </div>

              {/* Representative Albums Strip */}
              {benchData.albums && benchData.albums.length > 0 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {benchData.albums.map((a) => (
                    <div
                      key={a.id}
                      className="w-28 shrink-0 p-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-1.5"
                    >
                      {a.cover && (
                        <img src={a.cover} alt={a.title} className="w-full h-24 rounded-lg object-cover" />
                      )}
                      <div className="text-[11px] font-medium text-[var(--ink-primary)] truncate">
                        {a.title}
                      </div>
                      <div className="font-tech text-[9px] text-[var(--ink-muted)]">
                        {a.releaseDate?.slice(0, 4) || a.recordType}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Popularity Ranked Tracks */}
              <div className="space-y-2 max-h-96 overflow-y-auto custom-scroll pr-1">
                <div className="font-tech text-[10px] uppercase text-[var(--ink-muted)]">
                  热门曲目收听热度排行（HEAT INDEX 0–100）
                </div>
                {benchData.tracks.map((t) => (
                  <div
                    key={t.id}
                    className="p-2.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="font-tech text-[10px] text-[var(--accent)] w-4">
                          {String(t.order).padStart(2, '0')}
                        </span>
                        <span className="font-medium text-[var(--ink-primary)] truncate">
                          {t.title}
                        </span>
                        <span className="text-[10px] text-[var(--ink-muted)] truncate hidden sm:inline">
                          · {t.album}
                        </span>
                      </div>
                      <span className="font-tech text-[11px] font-semibold text-[var(--accent)] shrink-0">
                        热度 {t.heatScore}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--bg-panel)] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${t.heatScore}%`,
                          backgroundColor: t.heatScore >= 85 ? 'var(--accent)' : 'var(--meter-ok)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Right 6 cols: AI Cross-Genre Golden Ratio Blueprint */}
            <section className="xl:col-span-6 hi-fi-panel rounded-2xl p-5 space-y-4">
              {!benchReport ? (
                <div className="rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-inset)] p-10 text-center space-y-3">
                  <BarChart3 className="w-8 h-8 text-[var(--accent)] mx-auto opacity-80" />
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    点击左侧「AI 拆解跨曲风精品配方」
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
                    系统将结合左侧真实收听热度与专辑分布，提炼高收听专辑的跨曲风黄金配比，自动为您指定的 DAVYLAB 签约 AI 歌手产出 100% 原创脱敏的精品专辑蓝图。
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
                    <div>
                      <div className="font-tech text-[10px] text-[var(--accent)] uppercase">
                        CROSS-GENRE ALBUM FORMULA · {benchReport.engineLabel}
                      </div>
                      <h3 className="font-editorial text-lg font-semibold text-[var(--ink-primary)] mt-0.5">
                        {benchReport.recommendedAlbum.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleAdoptBenchmarkAlbum}
                      className="tactile-key px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold shrink-0"
                    >
                      导入专辑工作室精编
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {benchReport.benchmarkSummary}
                  </p>

                  {/* Genre Ratio Bars */}
                  <div className="space-y-2">
                    <div className="font-tech text-[10px] uppercase text-[var(--ink-muted)]">
                      高收听专辑跨曲风黄金配比
                    </div>
                    {benchReport.genreMix.map((g, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[var(--ink-primary)]">{g.genre}</span>
                          <span className="font-tech text-[var(--accent)] font-bold">{g.ratioPct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[var(--bg-panel)] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${g.ratioPct}%`, backgroundColor: 'var(--accent)' }}
                          />
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">{g.role}</div>
                      </div>
                    ))}
                  </div>

                  {/* Preview Multi-Genre Tracklist */}
                  <div className="space-y-1.5 pt-2 border-t border-[var(--line-subtle)]">
                    <div className="font-tech text-[10px] uppercase text-[var(--ink-muted)]">
                      生成的原创跨曲风曲目表（导入后可全要素自定义）
                    </div>
                    {benchReport.recommendedAlbum.tracks.map((t, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-tech text-[10px] text-[var(--accent)]">
                            {String(t.trackNumber || idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-medium text-[var(--ink-primary)] truncate">
                            《{t.title}》
                          </span>
                        </div>
                        <span className="font-tech text-[10px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                          {t.genreLabel || t.recipeId} · {t.bpm} BPM
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN DASHBOARD VIEW (Clean Executive Command Center)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Row 1: Editorial Header & Flow Music Plus 10,000 Cockpit */}
      <section className="hi-fi-stage rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--line-subtle)]">
          <div>
            <div className="flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-[var(--accent)]">
              <span>01 · DAVYLAB RECORD LABEL COMMAND</span>
              <span className="text-[var(--line-strong)]">/</span>
              <span>FLOW PLUS · 10,000 CREDITS</span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] mt-1.5">
              AI 唱片制作与明星经纪总控台
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHubSubView('benchmark')}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-xs font-medium text-[var(--ink-primary)]"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>歌手专辑热度拆解</span>
            </button>
            <button
              type="button"
              onClick={() => setAlbumComposerOpen((prev) => !prev)}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>新建跨曲风专辑</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToWorkbench('plan')}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>单曲制造台</span>
            </button>
          </div>
        </div>

        {/* 4 Precision Credit & Production Meters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-5">
          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)] p-3.5">
            <div className="flex items-center justify-between text-[10px] font-tech uppercase tracking-wider text-[var(--ink-muted)]">
              <span>PLUS 月度余量</span>
              <button
                type="button"
                onClick={() => {
                  setUsedInput(String(ledger.usedCredits));
                  setEditingLedger((p) => !p);
                }}
                className="text-[var(--accent)] hover:underline"
              >
                校准
              </button>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="font-tech text-2xl font-bold text-[var(--ink-primary)]">
                {burn.monthlyRemaining.toLocaleString()}
              </span>
              <span className="font-tech text-[11px] text-[var(--ink-muted)]">
                / {ledger.monthlyLimit.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--bg-inset)] mt-2.5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(2, 100 - burn.usagePct)}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[var(--ink-secondary)] mt-1.5">
              <span>距重置 {daysLeft} 天</span>
              <span className="font-tech">今日赠额 +{burn.dailyBonusRemaining}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)] p-3.5">
            <div className="text-[10px] font-tech uppercase tracking-wider text-[var(--ink-muted)]">
              日均燃尽建议
            </div>
            <div className="flex items-baseline gap-1.5 mt-1.5">
              <span className="font-tech text-2xl font-bold text-[var(--accent)]">
                {burn.dailyTarget}
              </span>
              <span className="text-[11px] text-[var(--ink-muted)]">分 / 天</span>
            </div>
            <div className="text-[11px] text-[var(--ink-secondary)] mt-2 leading-relaxed">
              可稳出 <strong className="font-tech text-[var(--ink-primary)]">{burn.estAlbumsOf8}</strong> 张 8 首专辑，或{' '}
              <strong className="font-tech text-[var(--ink-primary)]">{burn.estFullSinglesWithMv}</strong> 套「单曲+720p MV」
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)] p-3.5">
            <div className="flex items-center justify-between text-[10px] font-tech uppercase tracking-wider text-[var(--ink-muted)]">
              <span>快捷记账</span>
              <span className="font-tech text-[var(--ink-secondary)]">已出 {ledger.songsGenerated} 首</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mt-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogCredits('song', FLOW_CREDIT_RULES.songGenerate, 'Flow 出曲')}
                className="tactile-key px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-center"
              >
                <div className="font-tech text-xs font-semibold text-[var(--ink-primary)]">-5</div>
                <div className="text-[9px] text-[var(--ink-muted)]">整曲</div>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickLogCredits('section-refine', FLOW_CREDIT_RULES.sectionRefine, '局部精修')
                }
                className="tactile-key px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-center"
              >
                <div className="font-tech text-xs font-semibold text-[var(--ink-primary)]">-3</div>
                <div className="text-[9px] text-[var(--ink-muted)]">局部改</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogCredits('veo-master', 45, '15s 720p预告')}
                className="tactile-key px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-center"
              >
                <div className="font-tech text-xs font-semibold text-[var(--accent)]">-45</div>
                <div className="text-[9px] text-[var(--ink-muted)]">宣传片</div>
              </button>
            </div>
            <div className="text-[10px] text-[var(--ink-muted)] mt-1.5 truncate">
              优先扣每日赠额，再扣月度池
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)] p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-tech uppercase tracking-wider text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1">
                <Inbox className="w-3 h-3 text-[var(--accent)]" />
                INBOX & 签约明星
              </span>
              <button
                type="button"
                onClick={onRefreshInbox}
                className="text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                title="扫描本地 Inbox"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-baseline justify-between mt-1.5">
              <div>
                <span className="font-tech text-2xl font-bold text-[var(--ink-primary)]">
                  {inboxCount}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)] ml-1">待审音频</span>
              </div>
              <button
                type="button"
                onClick={onGoToArtists}
                className="font-tech text-[10px] text-[var(--accent)] hover:underline"
              >
                {artists.length} 位签约歌手 →
              </button>
            </div>
            <button
              type="button"
              onClick={() => onGoToWorkbench('flow')}
              className="tactile-key mt-2 w-full py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)] flex items-center justify-center gap-1"
            >
              <span>前往盲测选曲台 ({savedWorks.length} 母带)</span>
              <ArrowRight className="w-3 h-3 text-[var(--accent)]" />
            </button>
          </div>
        </div>

        {editingLedger && (
          <div className="mt-4 pt-3 border-t border-[var(--line-subtle)] flex flex-wrap items-center gap-3 text-xs">
            <span className="text-[var(--ink-secondary)]">校准本月已用积分（总配额 10,000）：</span>
            <input
              type="number"
              min={0}
              max={10000}
              value={usedInput}
              onChange={(e) => setUsedInput(e.target.value)}
              className="w-28 px-2.5 py-1 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-inset)] font-tech text-xs text-[var(--ink-primary)]"
            />
            <button
              type="button"
              onClick={() => {
                const parsed = Math.max(0, Math.min(10000, Number(usedInput) || 0));
                onUpdateLedger({ ...ledger, monthlyLimit: 10000, usedCredits: parsed });
                setEditingLedger(false);
                showToast(`已校准余额：${(10000 - parsed).toLocaleString()} 分`);
              }}
              className="px-3 py-1 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] font-semibold"
            >
              保存校准
            </button>
            <button
              type="button"
              onClick={() => setEditingLedger(false)}
              className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              取消
            </button>
          </div>
        )}

        {albumComposerOpen && (
          <div className="mt-4 p-4 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-panel)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent)]" />
                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                  新建跨曲风精品专辑（生成后自动进入全要素工作室自定义名称/意境/配色/UI/每首风格）
                </span>
              </div>
              <span className="font-tech text-[10px] text-[var(--ink-muted)]">
                {getAiEngineLabel(loadAiSettings())}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={selectedArtistIdForAlbum}
                onChange={(e) => setSelectedArtistIdForAlbum(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
              >
                {artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    主唱：{a.stageName}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={albumIdea}
                onChange={(e) => setAlbumIdea(e.target.value)}
                placeholder="输入专辑核心主题，如：雨夜都市与复古电台跨界 / 欧美灵魂与电子碰撞 / 高转发夏日热单合集..."
                className="flex-1 px-3 py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
              <select
                value={albumTrackCount}
                onChange={(e) => setAlbumTrackCount(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs font-tech text-[var(--ink-primary)]"
              >
                <option value={4}>4 首 EP</option>
                <option value={6}>6 首精选 EP</option>
                <option value={8}>8 首标准专辑</option>
                <option value={10}>10 首大碟</option>
              </select>
              <button
                type="button"
                disabled={creatingAlbum}
                onClick={() => void handleGenerateAlbum()}
                className="tactile-key px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold disabled:opacity-50 shrink-0"
              >
                {creatingAlbum ? '策划生成中...' : '生成并精编'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Row 2: Two-Column Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Real-Time Charts & Compact Trend Launcher */}
        <section className="xl:col-span-7 hi-fi-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--line-subtle)]">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                <TrendingUp className="w-4 h-4 text-[var(--accent)]" />
                <span>流行音乐榜单雷达与趋势研判</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {trendReport && (
                <button
                  type="button"
                  onClick={() => setHubSubView('trend-detail')}
                  className="tactile-key px-3 py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] hover:border-[var(--accent-border)]"
                >
                  查看上次报告
                </button>
              )}
              <button
                type="button"
                disabled={analyzingTrend}
                onClick={() => void handleRunTrendAnalysis()}
                className="tactile-key inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-55"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{analyzingTrend ? '研判中...' : 'AI 综合分析趋势'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CHART_CHANNELS.map((ch) => {
              const active = selectedChannels.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleToggleChannel(ch.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] transition flex items-center gap-1.5 ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <span>{ch.label}</span>
                  <span className="font-tech text-[9px] opacity-70">{ch.tag}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => void fetchCharts(selectedChannels)}
              className="ml-auto inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent)]"
            >
              <RefreshCw className={`w-3 h-3 ${loadingCharts ? 'animate-spin' : ''}`} />
              <span>刷新 ({chartSongs.length})</span>
            </button>
          </div>

          {/* Compact Trend Summary Strip */}
          {trendReport ? (
            <div
              onClick={() => setHubSubView('trend-detail')}
              className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 cursor-pointer hover:opacity-95 transition flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-tech text-[10px] text-[var(--accent)] uppercase">
                  最新趋势简报 · {trendReport.proposals.length} 套立项提案就绪
                </div>
                <p className="text-xs text-[var(--ink-primary)] truncate mt-0.5">
                  {trendReport.summary}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-[var(--accent)] shrink-0 inline-flex items-center gap-1">
                展开 <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-inset)] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
                <Radio className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span>点击右上角「AI 综合分析趋势」或「歌手专辑热度拆解」，直出爆款企划配方</span>
              </div>
            </div>
          )}

          {/* Live Chart Samples Strip */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--ink-primary)]">
                实时热榜采样（试听 / 拆爆款基因 / 查该歌手专辑热度）
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-80 overflow-y-auto custom-scroll pr-1">
              {chartSongs.slice(0, 10).map((song, idx) => (
                <div
                  key={song.id}
                  className="flex items-center gap-2 p-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)] transition"
                >
                  <span className="font-tech text-[10px] text-[var(--ink-muted)] w-4 text-center shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <img
                    src={song.cover}
                    alt={song.title}
                    className="w-9 h-9 rounded-lg object-cover shrink-0 border border-[var(--line-subtle)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--ink-primary)] truncate">
                      {song.title}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleSearchBenchmarkArtist(song.artist)}
                      className="text-[10px] text-[var(--ink-muted)] hover:text-[var(--accent)] truncate block text-left"
                      title={`分析 ${song.artist} 的专辑曲目与听歌热度`}
                    >
                      {song.artist} · 查热度
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlaySong(song)}
                    className="w-7 h-7 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--accent)] shrink-0"
                    title="母带试听"
                  >
                    <Play className="w-3 h-3 ml-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onExtractSongDna(song)}
                    className="px-2 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[10px] font-medium text-[var(--accent)] shrink-0"
                  >
                    拆基因
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right 5 cols: Active Single + Signed Artists Preview + Multi-Genre Albums */}
        <section className="xl:col-span-5 space-y-4">
          {/* Active Single Quick Card */}
          <div className="hi-fi-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                <Disc3 className="w-4 h-4 text-[var(--accent)]" />
                <span>当前在制单曲</span>
              </div>
              <span className="font-tech text-[10px] px-2 py-0.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                {STATUS_LABELS[activeProject.workflowStatus || 'planning']}
              </span>
            </div>

            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-editorial text-lg font-semibold text-[var(--ink-primary)] truncate">
                  《{activeProject.title || '未命名单曲'}》
                </h3>
                <span className="font-tech text-[10px] text-[var(--ink-muted)] shrink-0">
                  {activeProject.artistName}
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-secondary)] line-clamp-2">
                {activeProject.spiritNote || activeProject.userIdea}
              </p>
              <div className="grid grid-cols-3 gap-1.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => onGoToWorkbench('plan')}
                  className="tactile-key py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)] flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-[var(--accent)]" />
                  <span>策划作词</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGoToWorkbench('poster')}
                  className="tactile-key py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)] flex items-center justify-center gap-1"
                >
                  <Sliders className="w-3 h-3 text-[var(--accent)]" />
                  <span>动态海报</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGoToWorkbench('mv')}
                  className="tactile-key py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)] flex items-center justify-center gap-1"
                >
                  <Film className="w-3 h-3 text-[var(--accent)]" />
                  <span>数字人MV</span>
                </button>
              </div>
            </div>
          </div>

          {/* DAVYLAB Signed AI Stars Strip */}
          <div className="hi-fi-panel rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-primary)]">
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[var(--accent)]" />
                DAVYLAB 签约 AI 明星（{artists.length}）
              </span>
              <button
                type="button"
                onClick={onGoToArtists}
                className="text-[11px] text-[var(--accent)] hover:underline font-normal"
              >
                管理声纹与形象 →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {artists.slice(0, 4).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={onGoToArtists}
                  className="p-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] transition flex items-center gap-2 text-left"
                >
                  <img
                    src={a.avatarDataUrl}
                    alt={a.stageName}
                    className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[var(--line-strong)]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                      {a.stageName}
                    </div>
                    <div className="text-[9px] text-[var(--ink-muted)] truncate">{a.laneLabel}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Multi-Genre Albums Queue */}
          <div className="hi-fi-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                <Layers className="w-4 h-4 text-[var(--accent)]" />
                <span>专辑 / EP 生产排单（{albums.length}）</span>
              </div>
              <button
                type="button"
                onClick={() => setAlbumComposerOpen(true)}
                className="text-[11px] text-[var(--accent)] hover:underline"
              >
                + 新专辑
              </button>
            </div>

            {albums.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-inset)] p-5 text-center space-y-2">
                <div className="text-xs text-[var(--ink-secondary)]">尚无在制跨曲风专辑</div>
                <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                  可点击顶部「歌手专辑热度拆解」借鉴爆款配比，或直接点击「新建跨曲风专辑」为签约 AI 明星发行首张 EP。
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {albums.map((alb) => {
                  const isExpanded = expandedAlbumId === alb.id;
                  const boundArtist = artists.find((a) => a.id === alb.artistId);
                  return (
                    <div
                      key={alb.id}
                      className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] overflow-hidden"
                    >
                      <div
                        className="p-3.5 cursor-pointer hover:bg-[var(--bg-hover)] transition"
                        onClick={() => setExpandedAlbumId(isExpanded ? null : alb.id)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-tech text-[9px] tracking-[0.14em] text-[var(--accent)] uppercase">
                                {boundArtist ? boundArtist.stageName : alb.artistName}
                              </span>
                              {alb.palette && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-white/20"
                                  style={{ backgroundColor: alb.palette.primary }}
                                />
                              )}
                            </div>
                            <h3 className="font-editorial text-base font-semibold text-[var(--ink-primary)] truncate">
                              {alb.title}
                            </h3>
                          </div>
                          <span className="font-tech text-[10px] text-[var(--ink-muted)] shrink-0">
                            {alb.tracks.length} 首
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ink-secondary)] mt-1 line-clamp-2">
                          {alb.concept}
                        </p>
                        <div
                          className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-[var(--line-subtle)]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onEditAlbumAtelier(alb)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                          >
                            <Palette className="w-3 h-3" />
                            <span>精编全要素（配色/UI/跨曲风）</span>
                          </button>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => void handleCopyAlbumQueue(alb)}
                              className="inline-flex items-center gap-1 text-[10px] text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                            >
                              <Copy className="w-3 h-3" />
                              <span>复制队列</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteAlbum(alb.id)}
                              className="text-[10px] text-[var(--ink-muted)] hover:text-[var(--heart)]"
                            >
                              移除
                            </button>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-[var(--line-subtle)] bg-[var(--bg-panel)] divide-y divide-[var(--line-subtle)]">
                          {alb.tracks.map((track) => (
                            <div
                              key={track.id}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-[var(--bg-hover)] transition"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-tech text-[10px] text-[var(--ink-muted)]">
                                    {String(track.trackNumber).padStart(2, '0')}
                                  </span>
                                  <span className="text-xs font-medium text-[var(--ink-primary)] truncate">
                                    {track.title}
                                  </span>
                                  <span className="font-tech text-[9px] px-1.5 py-0.5 rounded bg-[var(--bg-inset)] border border-[var(--line-subtle)] text-[var(--accent)] shrink-0">
                                    {track.genreLabel || ROLE_LABELS[track.role]}
                                  </span>
                                </div>
                                <div className="text-[10px] text-[var(--ink-muted)] truncate mt-0.5">
                                  {track.bpm} BPM · {ROLE_LABELS[track.role]} · {STATUS_LABELS[track.status]}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenTrackInWorkbench(alb, track)}
                                className="tactile-key px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[10px] font-semibold text-[var(--accent)] shrink-0"
                              >
                                制作此曲
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
