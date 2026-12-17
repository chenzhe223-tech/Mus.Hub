import type {
  CreatorProject,
  FlowCreditLedger,
  IndustryScore,
  MtvMode,
  MtvShotItem,
  MusicRecipe,
  MvTierMode,
  PosterPromptPack,
  QualityCheckItem,
  TempoLevel,
  VeoQualityMode,
  VideoPlatformPack,
  VirtualArtist,
  VisualBible,
  VocalType,
} from './types';

export const TEMPO_OPTIONS: { id: TempoLevel; label: string; desc: string; bpm: number }[] = [
  { id: 'slow', label: '慢板深情', desc: '适合催泪、叙事、雨夜抒情', bpm: 72 },
  { id: 'gentle', label: '舒缓松弛', desc: '适合治愈、咖啡馆、深夜陪伴', bpm: 86 },
  { id: 'upbeat', label: '轻快律动', desc: '适合旅行、日落、复古摇摆', bpm: 106 },
  { id: 'energetic', label: '动感卡点', desc: '适合燃向剪辑、短视频高能', bpm: 122 },
];

export const VOCAL_OPTIONS: { id: VocalType; label: string }[] = [
  { id: 'female', label: '女声演唱' },
  { id: 'male', label: '男声演唱' },
  { id: 'duet', label: '男女对唱' },
  { id: 'instrumental', label: '纯音乐（无人声）' },
];

export const INDUSTRY_CRITERIA: {
  key: keyof IndustryScore;
  label: string;
  hint: string;
  fixInstruction: string;
}[] = [
  {
    key: 'hook',
    label: '抓耳度与记忆点',
    hint: '副歌有没有一下记住的旋律',
    fixInstruction:
      'Make the chorus melody noticeably catchier and more memorable with a clearer melodic lift.',
  },
  {
    key: 'lyricFit',
    label: '词曲贴合与咬字',
    hint: '吐字是否清晰、情绪配不配歌词',
    fixInstruction:
      'Improve vocal pronunciation clarity and phrasing so the singing naturally matches the emotional meaning of the lyrics.',
  },
  {
    key: 'arrangement',
    label: '编曲层次与推进',
    hint: '前奏→主歌→副歌起伏是否明显',
    fixInstruction:
      'Create stronger dynamic progression from a minimal intimate verse into a fuller, richer chorus with layered instruments.',
  },
  {
    key: 'vocalTexture',
    label: '嗓音 / 主奏质感',
    hint: '音色是否动听、有真情实感',
    fixInstruction:
      'Refine the lead vocal (or lead instrument) tone to sound warmer, more expressive, and emotionally authentic.',
  },
  {
    key: 'cleanMix',
    label: '听感干净与耐听度',
    hint: '混音是否通透、无杂音失真',
    fixInstruction:
      'Clean up the mix, reduce excessive reverb or muddiness, and keep the overall sound crisp and balanced.',
  },
];

export const COMMON_REVISION_ISSUES: { id: string; label: string; instruction: string }[] = [
  { id: 'long-intro', label: '前奏太长', instruction: 'Shorten the intro to 4 bars so the main theme enters faster.' },
  { id: 'weak-chorus', label: '副歌不够感人', instruction: 'Swell strings and emotional vocal power in the chorus for a stronger climax.' },
  { id: 'noisy-drums', label: '鼓点太吵', instruction: 'Soften the drums and percussion so they stay gentle and supportive.' },
  { id: 'blurry-vocal', label: '人声有点糊', instruction: 'Bring the lead vocal forward with clearer diction and less heavy reverb.' },
  { id: 'abrupt-end', label: '结尾太突然', instruction: 'Add a natural, lingering fade-out ending with solo piano or soft instrument.' },
  { id: 'no-vocal', label: '改成纯音乐', instruction: 'Remove all vocals completely and keep a rich instrumental version.' },
];

export const MUSIC_RECIPES: MusicRecipe[] = [
  {
    id: 'rainy-mandopop',
    name: '华语抒情钢琴',
    sceneTag: '雨天治愈',
    mood: '克制、潮湿、独自往前走的温柔',
    tempoLevel: 'slow',
    bpm: 74,
    defaultVocal: 'female',
    englishStyleBase:
      '2000s Mandopop emotional piano ballad, warm sparse acoustic piano arpeggios, expressive storytelling vocal, subtle cello and lush strings swell in the chorus, soft acoustic drums, nostalgic rainy-day atmosphere, clean studio mix',
    visualAtmosphere: '雨夜城市街灯、玻璃窗水雾、暖琥珀色便利店微光、胶片颗粒感',
    sampleIdea: '写一首像下雨傍晚独自撑伞回家的华语女声抒情歌，带点遗憾但很治愈',
    sampleLyrics: `[Verse 1]
玻璃窗上起了一层薄雾
街灯把影子拉得很孤独
那把折叠伞还留在门边
只是身边少了并肩的脚步

[Pre-Chorus 1]
公车驶过积水溅起微光
旧耳机里循环着那年乐章
我把未说完的晚安折进衣袋
迎着冷风慢慢学会不回头看

[Chorus 1]
又是一个下雨的傍晚
我站在路口听雨声缓缓
如果晴天总要等得很晚
我也会学着一个人勇敢
把所有遗憾交给晚风吹散

[Verse 2]
便利店暖灯照亮湿透的肩
热拿铁雾气模糊了时间
曾经以为走不出的那条长街
今夜竟也能走得从容坦然

[Pre-Chorus 2]
红绿灯变换着城市的呼吸
心跳在雨声里找到了节拍
不再追问你停在哪一站台
我把温柔留给明天的自己

[Chorus 2]
又是一个下雨的傍晚
我站在路口看灯火温暖
就算晴天总要等得很晚
我也已学会一个人勇敢
把所有遗憾酿成温柔陪伴

[Bridge]
雨停以后 街道会映出星光
湿漉漉的回忆 终究会慢慢晾干
不必再躲进旧时光的伞下
下一场晴朗 正在天边发亮

[Final Chorus]
又是一个下雨的傍晚
我收起雨伞听心跳缓缓
如果晴天注定来得很晚
就让我带着微笑向前看
每一次告别 都是重逢的开端

[Outro]
雨声渐远 街灯温柔亮着
一个人走回家 也能很坦然`,
  },
  {
    id: 'midnight-lofi',
    name: '深夜舒缓纯音',
    sceneTag: '专注 / 助眠',
    mood: '松弛、安静、暖灯陪伴',
    tempoLevel: 'gentle',
    bpm: 82,
    defaultVocal: 'instrumental',
    englishStyleBase:
      'Pure instrumental chillhop and midnight lo-fi beat, no vocals, warm dusty Rhodes electric piano chords, subtle vinyl crackle, soft brushed drums, mellow bassline, cozy late-night ambiance',
    visualAtmosphere: '深夜书桌暖台灯、窗外城市夜景与细雨、冒热气的咖啡杯',
    sampleIdea: '做一段适合深夜工作和阅读的舒缓纯音乐，不要人声，有一点雨声和暖钢琴',
    sampleLyrics: '',
  },
  {
    id: 'sunset-citypop',
    name: '复古日落律动',
    sceneTag: '开车 / Vlog',
    mood: '微风、霓虹、复古浪漫',
    tempoLevel: 'upbeat',
    bpm: 108,
    defaultVocal: 'female',
    englishStyleBase:
      '80s retro City Pop synth-funk groove, shimmering electric piano, punchy slap bass, bright brass stabs, breezy nostalgic vocal harmonies, coastal sunset highway vibe',
    visualAtmosphere: '黄金时刻海边公路、橘粉色晚霞、复古胶片色调、微风棕榈树',
    sampleIdea: '做一首适合海边日落开车的轻快复古流行歌，让人心情变好',
    sampleLyrics: `[Verse 1]
落日沿着海平线慢慢融化
收音机正播着旧时代的盛夏
橘色晚霞掠过后视镜的边
海风把城市的喧嚣全抛在后面

[Pre-Chorus 1]
油门轻踩节拍跟着浪花起伏
这一刻不需要目的地和地图

[Chorus 1]
沿着海岸线一直开到天亮
晚风把烦恼都吹成星光
霓虹在远方轻轻摇晃
这一首复古节奏属于今晚的自由时光

[Verse 2]
棕榈树影一排排倒退成胶片
汽水气泡在指尖微微发甜
车窗外灯塔闪着温柔节拍
所有犹豫都在此刻彻底打开

[Pre-Chorus 2]
调大音量让贝斯震动夜晚
趁着夏夜未央尽情旋转

[Chorus 2]
沿着海岸线一直开到天亮
晚风把烦恼都吹成星光
霓虹在远方轻轻摇晃
这一首复古节奏陪我们穿过漫长夜航

[Bridge]
无需追问明天会去向何方
今晚的月光只照亮自由方向
合成器滑过微咸的海浪
把心跳交给这场金色梦乡

[Final Chorus]
沿着海岸线一直开到天亮
晚风把烦恼都吹成星光
霓虹在海面闪闪发光
让这一刻永远定格在夏夜磁带中央

[Outro]
收音机渐弱 海浪轻声和唱
开往日出前的海岸`,
  },
  {
    id: 'guofeng-mist',
    name: '新国风意境',
    sceneTag: '国风 / 江南',
    mood: '空灵、诗意、东方美学',
    tempoLevel: 'gentle',
    bpm: 94,
    defaultVocal: 'female',
    englishStyleBase:
      'Modern Chinese Guzheng and Erhu blended with atmospheric electronic percussion, pentatonic melody, airy ethereal vocal, cinematic wide soundscape',
    visualAtmosphere: '烟雨江南青石巷、水墨晨雾、暖色灯笼倒映水面、留白构图',
    sampleIdea: '写一首江南烟雨意境的新国风歌曲，前奏有古筝，副歌空灵大气',
    sampleLyrics: `[Verse 1]
青石板路落下一场江南雨
墨色晕开千年前的诗句
乌篷船摇碎岸边暖色灯影
古筝一拨 唤醒满城烟景

[Pre-Chorus 1]
纸伞微斜 眉间掠过清风
半卷残书 写不尽山河梦

[Chorus 1]
风起云涌处 琴声破长空
一念入山水 万象在心中
烟雨过重楼 墨韵染苍穹
此去经年 仍见当年明月同

[Verse 2]
竹林深处听见钟声缓缓落
石桥流水映着白衣客经过
半盏清茶敬过往岁月如歌
提笔落款 将浮沉化作洒脱

[Pre-Chorus 2]
云雾散开 远峰隐约如画
一声轻叹 吹皱满池春花

[Chorus 2]
风起云涌处 琴声破长空
一念入山水 万象在心中
烟雨过重楼 墨韵染苍穹
任凭岁月流转 初心未曾动

[Bridge]
弦音骤起 似千帆越过沧海
回首望去 满城灯火皆自在
不问归期 只凭清风入怀
天地辽阔 心境自开

[Final Chorus]
风起云涌处 琴声破长空
一念入山水 万象在心中
烟雨落江南 诗意正从容
一曲清音 传遍万里山川梦

[Outro]
古筝余韵渐散 烟雨归平静
唯留一缕清风 伴明月长明`,
  },
  {
    id: 'travel-folk',
    name: '旅行民谣吉他',
    sceneTag: '旅拍 / 路书',
    mood: '自由、清澈、旷野微风',
    tempoLevel: 'upbeat',
    bpm: 96,
    defaultVocal: 'male',
    englishStyleBase:
      'Warm indie acoustic folk song, crisp fingerpicked acoustic guitar, gentle tambourine, warm authentic storytelling vocal, uplifting sing-along chorus, open road travel mood',
    visualAtmosphere: '清晨山间公路、穿过松林的金色阳光、背包与远山、温暖纪录片质感',
    sampleIdea: '给一次云南自由行旅拍配一首清澈温暖的民谣吉他歌，轻松自由',
    sampleLyrics: `[Verse 1]
把地图折进背包的夹层
下一站的风吹过陌生的城
清晨的雾气漫过山间弯道
吉他弦轻响 心情刚好

[Pre-Chorus 1]
关掉闹钟把时间交还给云海
阳光穿过松林照亮前方路牌

[Chorus 1]
只要路还在脚下延伸
每段风景都值得认真
迎着微风唱给自由的灵魂
不必急着抵达 远方自有回声

[Verse 2]
路边小馆飘来咖啡与麦香
陌生旅人分享沿途的夕阳
胶片相机定格笑弯的眉眼
这一刻的轻盈胜过万语千言

[Pre-Chorus 2]
山谷回荡着清澈的木吉他
所有疲惫都融化在晚霞

[Chorus 2]
只要路还在脚下延伸
每段风景都值得认真
迎着微风唱给自由的灵魂
把整片旷野装进心跳的韵律里保存

[Bridge]
偶尔也会遇到突如其来的阵雨
躲在木屋屋檐下听天地呼吸
云开之后彩虹挂在山脊
出发的意义 就是找回自己

[Final Chorus]
只要路还在脚下延伸
每段风景都值得认真
迎着微风唱给自由的灵魂
下一程日出 正等我们去见证

[Outro]
木吉他渐慢 晚风拂过松林
脚步轻快 走向下一个黎明`,
  },
  {
    id: 'short-video-beat',
    name: '短视频高能卡点',
    sceneTag: '卡点 / 科技感',
    mood: '干脆、高级、节奏鲜明',
    tempoLevel: 'energetic',
    bpm: 122,
    defaultVocal: 'instrumental',
    englishStyleBase:
      'Modern sleek electronic pop instrumental, no vocals, crisp percussive clicks, driving synth bass, clean build-up and satisfying beat drop, polished commercial mix for short video cuts',
    visualAtmosphere: '极简建筑光影、高对比金属质感、流畅几何线条、高级杂志大片',
    sampleIdea: '做一段适合产品展示和短视频卡点的高级感节奏纯音乐，干脆利落',
    sampleLyrics: '',
  },
];

const COPYRIGHT_ARTIST_KEYWORDS = [
  '孙燕姿',
  '周杰伦',
  '林俊杰',
  '陈奕迅',
  '王菲',
  '邓紫棋',
  '陶喆',
  '方大同',
  '五月天',
  '毛不易',
  'taylor swift',
  'stefanie sun',
  'jay chou',
  'billie eilish',
  'adele',
];

export function detectCopyrightedArtistNames(text: string): string[] {
  const lower = text.toLowerCase();
  return COPYRIGHT_ARTIST_KEYWORDS.filter((name) => lower.includes(name.toLowerCase()));
}

export function stripArtistNamesForSafePrompt(text: string): string {
  let result = text;
  for (const name of COPYRIGHT_ARTIST_KEYWORDS) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result.replace(new RegExp(escaped, 'gi'), '');
  }
  return result.replace(/\s+/g, ' ').trim();
}

export function parseIdeaIntoProject(
  idea: string,
  current: CreatorProject
): CreatorProject {
  const text = idea.trim();
  if (!text) return current;

  // 1. Match recipe
  let recipe = MUSIC_RECIPES[0];
  if (/纯音|背景音乐|bgm|学习|专注|助眠|工作|咖啡/i.test(text)) {
    recipe = MUSIC_RECIPES.find((r) => r.id === 'midnight-lofi') || recipe;
  } else if (/卡点|燃|科技|产品|高能|动感|电子/i.test(text)) {
    recipe = MUSIC_RECIPES.find((r) => r.id === 'short-video-beat') || recipe;
  } else if (/国风|古风|江南|古筝|水墨|诗词/i.test(text)) {
    recipe = MUSIC_RECIPES.find((r) => r.id === 'guofeng-mist') || recipe;
  } else if (/旅行|旅拍|云南|民谣|吉他|公路|旷野/i.test(text)) {
    recipe = MUSIC_RECIPES.find((r) => r.id === 'travel-folk') || recipe;
  } else if (/日落|海边|复古|city|霓虹|开车|夏/i.test(text)) {
    recipe = MUSIC_RECIPES.find((r) => r.id === 'sunset-citypop') || recipe;
  } else {
    recipe = MUSIC_RECIPES[0];
  }

  // 2. Detect vocal type
  let vocalType: VocalType = recipe.defaultVocal;
  if (/纯音乐|无人声|不要人声|纯伴奏|纯配乐|instrumental/i.test(text)) {
    vocalType = 'instrumental';
  } else if (/对唱|合唱/i.test(text)) {
    vocalType = 'duet';
  } else if (/男声|男生/i.test(text)) {
    vocalType = 'male';
  } else if (/女声|女生|孙燕姿|王菲|邓紫棋/i.test(text)) {
    vocalType = 'female';
  }

  // 3. Detect tempo
  let tempoLevel: TempoLevel = recipe.tempoLevel;
  if (/慢|深情|催泪|雨天|遗憾|安静/i.test(text)) tempoLevel = 'slow';
  else if (/舒缓|治愈|放松|深夜/i.test(text)) tempoLevel = 'gentle';
  else if (/轻快|开心|旅行|日落/i.test(text)) tempoLevel = 'upbeat';
  else if (/快|燃|卡点|动感|炸/i.test(text)) tempoLevel = 'energetic';

  // 3b. Detect explicit demo intent (default is ALWAYS full-length commercial song)
  const wantsDemoExplicitly = /\bdemo\b|小样|片段|短版|试听版|30秒|60秒|一分钟/i.test(text);
  const songLengthMode = wantsDemoExplicitly ? 'demo' : (current.songLengthMode || 'full');

  const safeIdea = stripArtistNamesForSafePrompt(text);
  const titleGuess =
    safeIdea.length <= 10
      ? safeIdea
      : recipe.id === 'rainy-mandopop'
      ? '雨夜微光'
      : recipe.id === 'midnight-lofi'
      ? '凌晨一点的暖灯'
      : recipe.id === 'sunset-citypop'
      ? '海岸线日落'
      : recipe.id === 'guofeng-mist'
      ? '烟雨入墨'
      : recipe.id === 'travel-folk'
      ? '风吹向下一站'
      : '星光节拍';

  const next: CreatorProject = {
    ...current,
    userIdea: text,
    briefConfirmed: false,
    title: titleGuess,
    recipeId: recipe.id,
    vocalType,
    tempoLevel,
    songLengthMode,
    moodText: recipe.mood,
    coreImagery: safeIdea || recipe.visualAtmosphere,
    spiritNote: `用「${recipe.name}」的质感表达：${safeIdea || recipe.mood}`,
    lyrics: vocalType === 'instrumental' ? '' : recipe.sampleLyrics,
    shots: buildMtvShots(recipe, current.mtvMode, safeIdea || recipe.mood, titleGuess),
    updatedAt: Date.now(),
  };

  return next;
}

export function countSingableLyricLines(lyrics: string): number {
  return lyrics
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^\[.*\]$/.test(line) && !/^\(.*\)$/.test(line)).length;
}

export function runBriefQualityChecks(project: CreatorProject): QualityCheckItem[] {
  const checks: QualityCheckItem[] = [];
  const idea = project.userIdea.trim();
  const flaggedArtists = detectCopyrightedArtistNames(`${project.userIdea} ${project.coreImagery} ${project.lyrics}`);
  const lengthMode = project.songLengthMode || 'full';
  const lyricLineCount = countSingableLyricLines(project.lyrics);

  // 1. Theme consistency
  const hasCore = project.coreImagery.trim().length >= 2 && project.title.trim().length >= 1;
  checks.push({
    id: 'theme-fit',
    label: '主题与意象贴合度',
    status: hasCore ? 'pass' : 'warn',
    detail: hasCore
      ? `已锁定核心意象「${project.coreImagery.slice(0, 24)}」，避免跑偏`
      : '请补充歌名与核心画面意象，确保生成内容不跑题',
  });

  // 2. Vocal vs Instrumental check
  const wantsInstrumentalInIdea = /纯音乐|无人声|不要人声|纯伴奏/i.test(idea);
  const instrumentalMismatch =
    (wantsInstrumentalInIdea && project.vocalType !== 'instrumental') ||
    (project.vocalType === 'instrumental' && project.lyrics.trim().length > 0) ||
    (project.vocalType !== 'instrumental' && project.lyrics.trim().length < 10);

  checks.push({
    id: 'vocal-match',
    label: '人声 / 纯音乐设定核对',
    status: instrumentalMismatch ? 'warn' : 'pass',
    detail:
      project.vocalType === 'instrumental'
        ? project.lyrics.trim().length > 0
          ? '当前选了纯音乐，建议清空歌词区以免 Flow Music 强行加入人声'
          : '已锁定纯音乐无人声模式，指令将明确禁止人声'
        : project.lyrics.trim().length < 10
        ? '当前为人声演唱，建议补充几句歌词以免模型自由发挥跑题'
        : '人声演唱与歌词段落已匹配就绪',
  });

  // 3. Mood & tempo check
  const slowMoodWithFastTempo =
    /治愈|遗憾|伤感|雨夜|助眠|安静/i.test(`${project.moodText} ${idea}`) &&
    project.tempoLevel === 'energetic';
  checks.push({
    id: 'mood-tempo',
    label: '情绪与节奏一致性',
    status: slowMoodWithFastTempo ? 'warn' : 'pass',
    detail: slowMoodWithFastTempo
      ? '检测到「安静/抒情」氛围却选了「动感卡点」节奏，建议改回慢板或舒缓'
      : '情绪基调与节奏快慢自然协调',
  });

  // 4. Full-song length & lyric volume check (prevents accidental 1-minute short outputs)
  if (project.vocalType !== 'instrumental') {
    const isShortForFull = lengthMode === 'full' && lyricLineCount < 16;
    checks.push({
      id: 'duration-volume',
      label: '完整曲目时长与歌词体量',
      status: isShortForFull ? 'warn' : 'pass',
      detail:
        lengthMode === 'demo'
          ? `当前为短版 Demo 模式（1:00–1:30），有效歌词 ${lyricLineCount} 行`
          : isShortForFull
          ? `当前有效歌词仅 ${lyricLineCount} 行（建议 ≥ 20 行含两段主副歌与桥段），过短极易导致 Flow 只唱 1 分多钟`
          : `完整单曲模式（3:20–3:55）已就绪，有效歌词 ${lyricLineCount} 行`,
    });
  }

  // 5. Copyright safety check
  checks.push({
    id: 'copyright-safe',
    label: '防平台版权拦截检查',
    status: flaggedArtists.length > 0 ? 'warn' : 'pass',
    detail:
      flaggedArtists.length > 0
        ? `检测到歌手真名（${flaggedArtists.join('、')}），全量指令已自动过滤真名并转为风格描述，防止 Flow Music 拦截`
        : '未含真实歌手名或敏感词，可直接安全生成',
  });

  return checks;
}

export function buildAllInOneFlowMusicCommand(
  project: CreatorProject,
  artist?: VirtualArtist | null
): string {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const tempoObj = TEMPO_OPTIONS.find((t) => t.id === project.tempoLevel) || TEMPO_OPTIONS[0];
  const safeImagery = stripArtistNamesForSafePrompt(project.coreImagery || project.userIdea);
  const safeTitle = stripArtistNamesForSafePrompt(project.title || 'Untitled');
  const lengthMode = project.songLengthMode || 'full';

  const vocalDirective =
    project.vocalType === 'instrumental'
      ? 'Pure instrumental track, strictly NO vocals, NO singing, NO spoken words.'
      : artist?.englishVoiceDna
      ? `[LOCKED ARTIST VOICE IDENTITY · ${artist.consistencyCode}] ${stripArtistNamesForSafePrompt(artist.englishVoiceDna)}`
      : project.vocalType === 'female'
      ? 'Expressive, clear, slightly breathy female Mandarin lead vocal with authentic emotional delivery.'
      : project.vocalType === 'male'
      ? 'Warm, natural, expressive male Mandarin lead vocal with clear pronunciation.'
      : 'Emotional Mandarin male and female duet vocal with rich harmonies in the chorus.';

  const styleLine = project.customGenreLabel?.trim()
    ? `${project.customGenreLabel.trim()} — ${project.aiEnglishStylePrompt?.trim() || recipe.englishStyleBase}`
    : project.aiEnglishStylePrompt?.trim() || recipe.englishStyleBase;

  const durationDirective =
    lengthMode === 'demo'
      ? 'Target Duration & Format: Concise 70–95 second Demo preview focusing on Verse 1 and Hook Chorus.'
      : 'Target Duration & Format: FULL-LENGTH commercial studio release, 3:25–3:55 (205–235 seconds). Strictly DO NOT output a short 60–90 second demo, snippet, or early fade-out.';

  const architectureDirective =
    lengthMode === 'demo'
      ? 'Production Architecture (Demo): [Intro 6s] -> [Verse 1] -> [Pre-Chorus] -> [Chorus Hook] -> [Clean 6s Outro].'
      : 'Production Architecture (Full-Length Commercial Arc): [Intro 12–16s] -> [Verse 1] -> [Pre-Chorus 1] -> [Chorus 1] -> [Instrumental Interlude / Turnaround 10–14s] -> [Verse 2] -> [Pre-Chorus 2] -> [Chorus 2] -> [Emotional Bridge / Breakdown] -> [Elevated Final Chorus with lush harmonies] -> [Natural 15s Unclipped Outro Fade].';

  const lines: string[] = [
    `[NEW STANDALONE ORIGINAL TRACK · DO NOT EXTEND OR CONTINUE ANY PREVIOUS SONG]`,
    `Compose a brand-new, completely independent, studio-mastered 48kHz stereo song titled "${safeTitle}". Start from a fresh melody and chord progression (do not continue or remix any prior track).`,
    durationDirective,
    `Style & Arrangement: ${styleLine}.`,
    `Tempo: around ${tempoObj.bpm} BPM (${tempoObj.label}).`,
    `Vocal Direction (Consistent Voice Lock): ${vocalDirective}`,
    `Mood & Core Theme: ${project.moodText}. Imagery & story: ${safeImagery}.`,
    architectureDirective,
  ];

  if (artist && project.vocalType !== 'instrumental') {
    lines.push(
      `Artist Consistency Rule: Match the exact vocalist timbre, register, and delivery of ${artist.consistencyCode} as a NEW independent song in the same artist's album catalog (same voice, completely new melody & song).`
    );
  }

  if (project.referenceSourceNote?.trim()) {
    lines.push(
      `Audio Reference / Inspiration DNA (no artist imitation, original melody only): ${stripArtistNamesForSafePrompt(project.referenceSourceNote.trim())}.`
    );
  }

  if (project.vocalType !== 'instrumental' && project.lyrics.trim()) {
    lines.push(
      '',
      lengthMode === 'full'
        ? 'Perform the complete lyrics below at an unhurried commercial pace with musical breathing room, a full instrumental interlude between Chorus 1 and Verse 2, and a full final chorus + outro so the total track reaches 3:20–3:55:'
        : 'Use the following lyrics verbatim with natural phrasing:',
      project.lyrics.trim()
    );
  } else if (project.vocalType === 'instrumental') {
    lines.push(
      '',
      lengthMode === 'full'
        ? 'Full Instrumental Structure (3:25–3:55): [Intro 16s] -> [Theme A] -> [Development & Counter-Melody] -> [Full Climax Peak] -> [Quiet Mid-Bridge Breakdown] -> [Grand Final Restated Theme] -> [Warm 18s Fade-out Outro].'
        : 'Structure: [Intro] -> [Main Motif] -> [Rich Melodic Development] -> [Warm Fade-out Outro].'
    );
  }

  return lines.join('\n');
}

export function buildRevisionCommand(take: {
  scores: IndustryScore;
  issues: string[];
  customRevisionNote: string;
}): string {
  const parts: string[] = [];

  for (const item of INDUSTRY_CRITERIA) {
    if (take.scores[item.key] > 0 && take.scores[item.key] <= 3) {
      parts.push(`- ${item.fixInstruction}`);
    }
  }

  for (const issueId of take.issues) {
    const found = COMMON_REVISION_ISSUES.find((i) => i.id === issueId);
    if (found) parts.push(`- ${found.instruction}`);
  }

  if (take.customRevisionNote.trim()) {
    parts.push(`- Additional user note: ${take.customRevisionNote.trim()}`);
  }

  if (parts.length === 0) {
    return 'Keep the overall melody and mood, make the vocal/lead instrument slightly cleaner and the final chorus more emotionally lifting.';
  }

  return [
    'Please refine this song while keeping its core melody and atmosphere, applying these adjustments:',
    ...parts,
  ].join('\n');
}

export function buildMtvShots(
  recipe: MusicRecipe,
  mode: MtvMode,
  imagery: string,
  title: string
): MtvShotItem[] {
  const cleanImagery = stripArtistNamesForSafePrompt(imagery || recipe.visualAtmosphere);
  if (mode === 'loop-ambient') {
    return [
      {
        id: 'shot-loop',
        section: '全曲循环氛围镜头（省积分推荐，仅需 1 段）',
        durationSec: 8,
        prompt: `Cinematic loopable ambient video for the song "${title}". Scene: ${recipe.visualAtmosphere}, inspired by "${cleanImagery}". Gentle continuous motion (rain, wind, soft light reflection), stable framing, 35mm film grain, seamless loop.`,
      },
    ];
  }
  return [
    {
      id: 'shot-1',
      section: '镜头 1 · 前奏定场',
      durationSec: 6,
      prompt: `Wide establishing cinematic shot: ${recipe.visualAtmosphere} (${cleanImagery}). Slow camera push-in, calm atmospheric lighting.`,
    },
    {
      id: 'shot-2',
      section: '镜头 2 · 主歌情绪铺垫',
      durationSec: 8,
      prompt: `Medium intimate shot in the same setting and color palette (${recipe.visualAtmosphere}), quiet emotional storytelling matching "${title}", shallow depth of field.`,
    },
    {
      id: 'shot-3',
      section: '镜头 3 · 副歌高潮画面',
      durationSec: 8,
      prompt: `Sweeping emotional climax shot in the same visual world (${recipe.visualAtmosphere}), luminous highlights, heightened atmosphere for "${cleanImagery}".`,
    },
    {
      id: 'shot-4',
      section: '镜头 4 · 尾奏治愈留白',
      durationSec: 6,
      prompt: `Lingering peaceful pull-back shot in the same scene (${recipe.visualAtmosphere}), soft fading light, quiet healing resolution.`,
    },
  ];
}

export function buildAllInOneMtvCommand(project: CreatorProject): string {
  const lines = [
    `MTV 视觉统筹方案：《${project.title || '未命名单曲'}》`,
    `模式：${project.mtvMode === 'loop-ambient' ? '省积分单镜头循环' : '多镜头连续剧情'}`,
    '',
    ...project.shots.map((s, idx) => `[${idx + 1}] ${s.section} (${s.durationSec}s)\n${s.prompt}`),
  ];
  return lines.join('\n\n');
}


export function formatWorkCredit(customArtist: string): string {
  const clean = (customArtist || '').trim();
  if (!clean) return 'By DAVYLAB';
  if (/by\s+davylab$/i.test(clean)) return clean;
  if (/^davylab$/i.test(clean)) return 'By DAVYLAB';
  return `${clean} · By DAVYLAB`;
}

export function extractHeroLyricLine(lyrics: string, fallback: string): string {
  const lines = lyrics
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('[') && !l.startsWith('('));
  return lines[Math.min(4, Math.max(0, lines.length - 1))] || lines[0] || fallback;
}

export function buildPosterPromptsForAi(project: CreatorProject): PosterPromptPack[] {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const title = project.title.trim() || '未命名单曲';
  const fullCredit = formatWorkCredit(project.artistName);
  const heroLine = extractHeroLyricLine(project.lyrics, project.moodText);
  const spirit = project.spiritNote.trim() || project.moodText;
  const scene = project.coreImagery.trim() || recipe.visualAtmosphere;
  const custom = project.aiCustomPosters || {};

  const base: PosterPromptPack[] = [
    {
      platform: 'wechat-greenbook',
      label: '微信小绿书（3:4 竖版图文）',
      ratio: '3:4',
      usageTip: '适合微信图文首图，杂志编辑排版感，强情绪留白',
      promptForAi: `请为我的原创音乐单曲《${title}》设计一张「微信小绿书」风格的高级感推广海报（竖版 3:4 比例）。
【音乐精神内核】${spirit}
【画面核心意象】${scene}，整体融合「${recipe.visualAtmosphere}」的电影胶片质感。
【构图与排版】采用独立艺术杂志封面构图，上方保留 25% 柔和留白放置极简衬线体主标题“${title}”，下方以克制细腻的小字排布歌词金句“${heroLine}”，底部角落留出极简署名“${fullCredit}”。
【色调与光影】低饱和电影色调、柔和自然光影与细腻纸张/胶片颗粒感，克制高级、无廉价促销感、无水印杂字。`,
    },
    {
      platform: 'xiaohongshu',
      label: '小红书（3:4 强氛围首图）',
      ratio: '3:4',
      usageTip: '首图强视觉钩子 + 高点击情绪氛围，顶部留标题区',
      promptForAi: `请为原创歌曲《${title}》生成一张「小红书」高点击氛围感音乐推广首图（竖版 3:4 比例）。
【主题与情绪】${project.moodText}，传达“${spirit}”的治愈与共鸣。
【视觉画面】以「${scene}」为主体，参考「${recipe.visualAtmosphere}」，近景带细腻光斑与空气感，主体清晰吸睛。
【文字与留白】画面上部 1/3 留出干净呼吸空间，融入大号精致中文标题“${title}”与副标题“${heroLine}”，角落低调落标“By DAVYLAB”。整体像网易云/独立音乐人爆款单曲安利封面，色彩通透有质感。`,
    },
    {
      platform: 'douyin',
      label: '抖音（9:16 竖屏音乐封面）',
      ratio: '9:16',
      usageTip: '主体居中偏上，底部自动留出 25% 避开抖音文案栏',
      promptForAi: `请为原创歌曲《${title}》生成一张「抖音」竖屏音乐推广封面海报（9:16 比例）。
【精神内核】${spirit}
【画面构图】电影纵深感竖屏画面，核心场景为「${scene}」（${recipe.visualAtmosphere}）。视觉主体与歌名“${title}”集中在画面中上部安全区，右下与底部 25% 区域做自然暗角渐隐留白（用于避开抖音点赞栏与底部文案）。
【氛围要求】强情绪代入感、电影宽银幕光影、细节精致，中央偏下可附一句简洁金句“${heroLine}”，左上或顶部极简小标“By DAVYLAB”。`,
    },
    {
      platform: 'instagram',
      label: 'Instagram（1:1 唱片封套）',
      ratio: '1:1',
      usageTip: '独立黑胶唱片封套美学，适合 Feed 与音乐单曲封面',
      promptForAi: `Create an indie vinyl album cover art poster (1:1 square ratio) for the original music single "${title}" by ${fullCredit}.
Core Spirit & Mood: ${spirit} (${project.moodText}).
Visual Scene: ${scene}, with aesthetic elements of ${recipe.visualAtmosphere}.
Art Direction: Minimalist contemporary record label aesthetic, tactile analog film grain, subtle typography featuring "${title}" and a small restrained footer imprint "By DAVYLAB", balanced negative space, gallery-worthy color grading, no cluttered badges.`,
    },
  ];
  return base.map((item) => ({
    ...item,
    promptForAi: custom[item.platform]?.trim() || item.promptForAi,
  }));
}

export function buildVideoPlatformPacks(project: CreatorProject): VideoPlatformPack[] {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const title = project.title.trim() || '未命名单曲';
  const fullCredit = formatWorkCredit(project.artistName);
  const startStr = formatMmSs(project.highlightStartSec);
  const endStr = formatMmSs(project.highlightStartSec + project.highlightDurationSec);

  return [
    {
      platform: 'youtube',
      label: 'YouTube（16:9 完整版）',
      ratio: '16:9',
      title: `${title} - ${fullCredit} | ${recipe.name} (Original Music)`,
      caption: `🎧 ${title} — ${project.spiritNote}\n\n00:00 Intro\n${startStr} Highlight (${startStr}–${endStr})\n\nBy DAVYLAB`,
      hashtags: ['#OriginalMusic', '#AIMusic', '#FlowMusic', '#ByDAVYLAB'],
    },
    {
      platform: 'douyin',
      label: '抖音（9:16 竖屏）',
      ratio: '9:16',
      title: `《${title}》｜戴上耳机听这 ${project.highlightDurationSec} 秒`,
      caption: `${project.spiritNote}\n截取了 ${startStr}–${endStr} 最抓耳的一段，你会把这首歌送给谁？`,
      hashtags: ['#原创音乐', '#深夜听歌', '#治愈旋律', '#DAVYLAB出品'],
    },
    {
      platform: 'wechat-channels',
      label: '微信视频号（9:16）',
      ratio: '9:16',
      title: `《${title}》· 送给安静夜晚的一段原创旋律`,
      caption: `戴上耳机，听完这 ${project.highlightDurationSec} 秒。\n出品：${fullCredit} · DAVYLAB 出品`,
      hashtags: ['#视频号听歌', '#原创音乐', '#治愈系', '#DAVYLAB'],
    },
    {
      platform: 'tiktok',
      label: 'TikTok（9:16 海外）',
      ratio: '9:16',
      title: `${title} (${project.highlightDurationSec}s Highlight)`,
      caption: `Wait for the chorus at ${startStr} 🎧✨ Original music crafted by ${fullCredit}.`,
      hashtags: ['#newmusic', '#aimusic', '#chillvibes', '#originalsound'],
    },
    {
      platform: 'instagram',
      label: 'Instagram（Reels / 封面）',
      ratio: '1:1',
      title: `${title} · Single · ${fullCredit}`,
      caption: `New original release "${title}". By DAVYLAB.`,
      hashtags: ['#OriginalSound', '#IndieVibes', '#MusicRelease', '#ByDAVYLAB'],
    },
  ];
}

export function calcAverageScore(scores: IndustryScore): number {
  const vals = Object.values(scores).filter((v) => v > 0);
  if (vals.length === 0) return 0;
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
}

export function formatMmSs(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

/**
 * Flow Music Plus (10,000 monthly credits + Veo per-second billing) rule engine
 */
export const FLOW_CREDIT_RULES = {
  songGenerate: 5,
  sectionRefine: 3,
  stemSplit: 2,
  veoPerSec360p: 1,
  veoPerSec720p: 3,
};

export function estimateVeoShotCredits(
  durationSec: number,
  quality: VeoQualityMode = '720p-master'
): number {
  const rate =
    quality === '360p-draft'
      ? FLOW_CREDIT_RULES.veoPerSec360p
      : FLOW_CREDIT_RULES.veoPerSec720p;
  return Math.max(1, Math.round(durationSec * rate));
}

export function estimateProjectVideoCredits(
  shots: MtvShotItem[],
  quality: VeoQualityMode = '720p-master'
): number {
  return shots.reduce((sum, s) => sum + estimateVeoShotCredits(s.durationSec, quality), 0);
}

export function computeBurnDownPlan(ledger: FlowCreditLedger, daysLeft: number) {
  const monthlyRemaining = Math.max(0, ledger.monthlyLimit - ledger.usedCredits);
  const dailyBonusRemaining = Math.max(
    0,
    (ledger.dailyBonusLimit ?? 50) - (ledger.dailyBonusUsed ?? 0)
  );
  const totalAvailable = monthlyRemaining + dailyBonusRemaining;
  const dailyTarget = Math.max(10, Math.round(monthlyRemaining / Math.max(1, daysLeft)));
  const estFullSinglesWithMv = Math.floor(monthlyRemaining / 120); // ~15 audio + ~105 720p MV/promo
  const estAlbumsOf8 = Math.floor(monthlyRemaining / 600); // 8 tracks + promos
  const usagePct = Math.min(
    100,
    Math.round((ledger.usedCredits / Math.max(1, ledger.monthlyLimit)) * 100)
  );
  return {
    monthlyRemaining,
    dailyBonusRemaining,
    totalAvailable,
    dailyTarget,
    estSongsOnly: Math.floor(totalAvailable / FLOW_CREDIT_RULES.songGenerate),
    estFullSinglesWithMv,
    estAlbumsOf8,
    usagePct,
  };
}

/**
 * Flow Music (Lyria) conversational section-painting command to avoid full-track re-roll waste.
 */
export function buildSectionPaintingCommand(
  sectionLabel: string,
  adjustmentFocus: string,
  keepMelody = true
): string {
  const preserve = keepMelody
    ? 'Keep the existing lead melody, BPM, and vocal timbre completely intact.'
    : 'Preserve the harmonic progression and mood while elevating the melodic phrasing.';
  return [
    `[Flow Music Section Edit · ${sectionLabel}]`,
    preserve,
    `Target adjustment on ${sectionLabel}: ${adjustmentFocus}.`,
    'Maintain clean 48kHz stereo headroom and seamless transition into adjacent sections.',
  ].join('\n');
}

/**
 * Visual Bible generator for Google Flow Veo "Ingredients to Video" visual consistency.
 */
export function buildVisualBible(
  project: CreatorProject,
  artist?: VirtualArtist | null
): VisualBible {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const cleanImagery = stripArtistNamesForSafePrompt(
    project.coreImagery || project.userIdea || recipe.visualAtmosphere
  );
  const title = stripArtistNamesForSafePrompt(project.title || 'Untitled');
  const lockedSubject = artist?.englishAppearanceLock
    ? `Visual Ingredient #1 (LOCKED ARTIST ${artist.stageName} / ${artist.consistencyCode}): ${stripArtistNamesForSafePrompt(artist.englishAppearanceLock)}. Maintain 100% identical face geometry, hairstyle, gender, and signature wardrobe (${artist.wardrobeSignature}) across every single shot of the album and MV.`
    : `Visual Ingredient #1 (Subject/Silhouette): Solitary expressive East Asian protagonist in understated wool coat, candid editorial film portrait, natural skin texture, quiet emotion matching "${cleanImagery}", shot on 50mm f/1.4 lens, 35mm Kodak Portra film aesthetic, clean neutral background for Flow Ingredients locking.`;

  return {
    artDirection: `${recipe.visualAtmosphere}, editorial 35mm cinema still for "${title}", restrained tactile grain, no glossy CGI`,
    protagonistPrompt: lockedSubject,
    environmentPrompt: `Visual Ingredient #2 (World/Set): ${recipe.visualAtmosphere}, anchored around "${cleanImagery}", atmospheric practical tungsten and soft window light, shallow depth of field, architectural symmetry, ultra-consistent color grading reference.`,
    colorAnchor: 'Deep charcoal shadows, warm amber tungsten highlights, muted film slate midtones',
    lightingStyle: 'Motivated practical light, soft rim separation, gentle atmospheric haze, zero neon clutter',
    cameraSignature: 'Anamorphic 35mm cinema lens, slow deliberate dolly & handheld micro-breathing, 24fps cadence',
  };
}

/**
 * Generates an official 3-view + studio headshot Character Sheet prompt for a DAVYLAB virtual artist
 * so the creator can lock this digital human as a permanent Flow Veo Ingredient.
 */
export function buildArtistCharacterSheetPrompt(artist: VirtualArtist): string {
  return [
    `Create a photorealistic 35mm film character consistency reference sheet (front portrait, 3/4 side profile, and medium upper-body singing stance) for virtual recording artist "${artist.stageName}" (${artist.englishName}, Code: ${artist.consistencyCode}).`,
    `Locked Physical Identity: ${stripArtistNamesForSafePrompt(artist.englishAppearanceLock)}.`,
    `Signature Wardrobe: ${artist.wardrobeSignature}.`,
    `Lighting & Medium: Soft neutral studio key light, authentic skin texture, natural hair strands, Kodak Portra 400 subtle grain, clean warm charcoal backdrop, strictly consistent facial proportions across all three angles for Google Flow Ingredients-to-Video locking.`,
  ].join('\n');
}

/**
 * Flow Music track extension command keeping the exact locked artist voice & arrangement.
 */
export function buildTrackExtendCommand(
  project: CreatorProject,
  artist?: VirtualArtist | null,
  targetDuration = '3:30–3:55 full album version'
): string {
  const voiceLock = artist?.englishVoiceDna
    ? `Strictly preserve the exact locked vocalist timbre (${artist.consistencyCode}: ${stripArtistNamesForSafePrompt(artist.englishVoiceDna)}).`
    : 'Strictly preserve the exact lead vocalist timbre, key, and BPM of the currently selected short take.';
  const tailLyricsMatch = project.lyrics.match(/(\[Verse 2\][\s\S]*|\[Bridge\][\s\S]*)/i);
  const tailLyrics = tailLyricsMatch ? tailLyricsMatch[0].trim() : '';
  const lines = [
    `[Flow Music Extend · ONLY FOR CONTINUING AN EXISTING SHORT TAKE OF "${project.title || 'Untitled'}"]`,
    `Seamlessly extend the selected short take of "${project.title || 'Untitled'}" into a complete ${targetDuration}.`,
    voiceLock,
    'Add an instrumental turnaround -> [Verse 2] -> atmospheric [Bridge] -> elevated [Final Chorus] with lush harmony layers -> smooth natural 15s [Outro] fade.',
    'Zero voice drift, zero tempo jump, cohesive 48kHz stereo master continuity.',
  ];
  if (project.vocalType !== 'instrumental' && tailLyrics) {
    lines.push('', 'Continue with these remaining sections verbatim:', tailLyrics);
  }
  return lines.join('\n');
}

/**
 * Digital Human Singing Performance MV Shotlist locked to Ingredient #1 (Virtual Artist).
 */
export function buildDigitalHumanPerformanceShots(
  project: CreatorProject,
  artist: VirtualArtist
): MtvShotItem[] {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const cleanImagery = stripArtistNamesForSafePrompt(
    project.coreImagery || project.userIdea || recipe.visualAtmosphere
  );
  const title = stripArtistNamesForSafePrompt(project.title || 'Untitled');
  const idTag = `Locked Artist Ingredient #1 (${artist.stageName} / ${artist.consistencyCode})`;

  return [
    {
      id: 'dh-perf-1',
      section: `数字人主唱开场 · ${artist.stageName} 麦克风定场`,
      durationSec: 6,
      beatAnchor: '00:00 – Intro / First Breath',
      cameraMove: 'Slow cinematic push-in toward studio condenser mic',
      sceneBuilderCue: `必传 ${idTag} 定妆照 + Ingredient #2 场景图，锁死脸部与穿搭`,
      prompt: `Intimate 35mm music video opening performance shot. ${idTag} standing calmly before a vintage brass studio microphone in ${recipe.visualAtmosphere} (${cleanImagery}). Subtle breathing, poised eye contact, warm tungsten rim light, exact facial and wardrobe continuity.`,
    },
    {
      id: 'dh-perf-2',
      section: `主歌深情演唱特写 · ${artist.stageName} 情绪叙事`,
      durationSec: 6,
      beatAnchor: 'Verse · Emotional Vocal Delivery',
      cameraMove: '50mm shallow-DOF gentle lateral drift',
      sceneBuilderCue: 'Scene Builder → Jump To 保持完全相同的数字人五官与光影角度，轻微自然演唱口型与头部律动',
      prompt: `Expressive close-up singing performance shot of ${idTag} passionately singing the verse of "${title}". Natural subtle lip and jaw singing motion, genuine micro-expressions, consistent hairstyle and outfit (${artist.wardrobeSignature}), soft atmospheric bokeh.`,
    },
    {
      id: 'dh-perf-3',
      section: `副歌高潮主舞台 · ${artist.stageName} 标志性演出`,
      durationSec: 8,
      beatAnchor: 'Chorus Drop · Peak Highlight (可同步作宣传片)',
      cameraMove: 'Fluid 120-degree orbit around performing artist',
      sceneBuilderCue: 'Scene Builder → Jump To 强化情绪张力与舞台光束，保留 100% 同一角色特征',
      prompt: `Iconic chorus climax music video shot featuring ${idTag} singing with full emotional release for "${title}". Sweeping warm amber practical lights and atmospheric haze in "${cleanImagery}", fluid cinematic camera orbit, zero character drift, 35mm anamorphic film grain.`,
    },
    {
      id: 'dh-perf-4',
      section: `尾奏余韵定格 · ${artist.stageName} 品牌落版`,
      durationSec: 6,
      beatAnchor: 'Outro · Produced by DAVYLAB Endcard',
      cameraMove: 'Slow pull-back to silhouette wide shot',
      sceneBuilderCue: 'Scene Builder → Extend 留白上方空间叠印艺名与 Produced by DAVYLAB 署名',
      prompt: `Poetic closing performance shot of ${idTag} finishing the final note of "${title}" in "${cleanImagery}". Gentle camera pull-back into atmospheric wide frame with clean upper negative space for editorial album credits, warm fading glow.`,
    },
  ];
}

export function formatArtistProducerCredit(
  artist?: VirtualArtist | null,
  fallbackArtistName?: string
): string {
  const lead = (artist?.stageName || fallbackArtistName || 'DAVYLAB Artist').trim();
  if (/DAVYLAB/i.test(lead)) return lead;
  return `${lead} · Produced by DAVYLAB`;
}

export function formatComplianceStamp(
  artist?: VirtualArtist | null,
  fallbackArtistName?: string
): string {
  const year = new Date().getFullYear();
  return `© ${year} ${formatArtistProducerCredit(artist, fallbackArtistName)} · AI 辅助创作（含 SynthID 溯源）`;
}

/**
 * Generates tiered MV / Promo Teaser shotlists aligned to Google Flow Scene Builder.
 */
export function buildTieredMvShots(
  project: CreatorProject,
  tier: MvTierMode
): MtvShotItem[] {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const cleanImagery = stripArtistNamesForSafePrompt(
    project.coreImagery || project.userIdea || recipe.visualAtmosphere
  );
  const title = stripArtistNamesForSafePrompt(project.title || 'Untitled');
  const bible = project.visualBible || buildVisualBible(project);

  if (tier === 'loop-ambient') {
    return [
      {
        id: 'mv-loop-1',
        section: '全曲循环氛围视觉（极省积分 · 1 镜头）',
        durationSec: 8,
        beatAnchor: '00:00 – Full Track Loop',
        cameraMove: 'Locked tripod + subtle micro parallax',
        sceneBuilderCue: 'Flow Ingredients-to-Video → 设为无缝循环背景 + 叠加 Sonic 动态歌词',
        prompt: `Seamless 8s loopable ambient cinema visualizer for "${title}". Anchor to Visual Ingredients (#1 & #2). ${recipe.visualAtmosphere} (${cleanImagery}). ${bible.lightingStyle}. Gentle continuous motion (rain ripples, drifting mist, soft light flicker), ${bible.cameraSignature}.`,
      },
    ];
  }

  if (tier === 'promo-teaser') {
    return [
      {
        id: 'promo-1',
        section: '宣传片 镜头 1 · 3秒悬念钩子',
        durationSec: 5,
        beatAnchor: `Highlight +00s (Hook Intro)`,
        cameraMove: 'Slow push-in close-up',
        sceneBuilderCue: 'Ingredients #1+#2 导入 → 选 9:16 竖屏或 16:9 横屏，360p 试拍满意后切 720p',
        prompt: `Opening 5s music promo teaser hook for "${title}". Using Ingredients #1 & #2: intimate close-up with atmospheric anticipation, "${cleanImagery}", ${bible.lightingStyle}, ${bible.cameraSignature}.`,
      },
      {
        id: 'promo-2',
        section: '宣传片 镜头 2 · 黄金副歌情绪爆发',
        durationSec: 5,
        beatAnchor: `Highlight +05s (Chorus Drop)`,
        cameraMove: 'Fluid lateral tracking shot',
        sceneBuilderCue: 'Scene Builder → Jump To 承接镜头 1 光影与人物服化道，卡在副歌第一拍切换',
        prompt: `Emotional climax 5s music teaser shot for "${title}". Keep exact character & palette from Ingredient #1/#2. Sweeping luminous atmosphere, heightened motion synced to chorus swell, "${cleanImagery}", ${bible.cameraSignature}.`,
      },
      {
        id: 'promo-3',
        section: '宣传片 镜头 3 · 余韵留白落版（叠歌名/二维码）',
        durationSec: 5,
        beatAnchor: `Highlight +10s (Title Endcard)`,
        cameraMove: 'Gentle pull-back wide shot',
        sceneBuilderCue: 'Scene Builder → Extend 5s 留出上方 30% 干净构图区域给 Sonic 落版标题',
        prompt: `Lingering 5s end-card shot for "${title}" promo trailer. Same world & color anchor (${bible.colorAnchor}), calm pull-back framing leaving clean negative space in upper third for editorial typography, fading warm light.`,
      },
    ];
  }

  if (tier === 'highlight-mv') {
    return [
      {
        id: 'hl-1',
        section: 'Intro · 氛围定场',
        durationSec: 6,
        beatAnchor: '00:00 – 00:15',
        cameraMove: 'Wide establishing slow dolly-in',
        sceneBuilderCue: 'Flow Ingredients-to-Video (Ingredient #2 主场景定调)',
        prompt: `Wide establishing cinematic shot for "${title}" Intro. ${recipe.visualAtmosphere}, "${cleanImagery}". ${bible.lightingStyle}, ${bible.cameraSignature}.`,
      },
      {
        id: 'hl-2',
        section: 'Verse · 主歌叙事推进',
        durationSec: 8,
        beatAnchor: '00:15 – 00:45',
        cameraMove: 'Medium handheld intimate follow',
        sceneBuilderCue: 'Scene Builder → Jump To 引入 Ingredient #1 主角进入主场景',
        prompt: `Intimate narrative medium shot for Verse of "${title}". Maintain exact subject from Ingredient #1 in Ingredient #2 set (${cleanImagery}), subtle gaze and breathing motion, shallow DOF, 35mm film grain.`,
      },
      {
        id: 'hl-3',
        section: 'Chorus · 副歌高潮释放',
        durationSec: 8,
        beatAnchor: '00:45 – 01:25',
        cameraMove: 'Sweeping crane / orbit motion',
        sceneBuilderCue: 'Scene Builder → Jump To 强化光影流动与情绪张力',
        prompt: `Luminous emotional climax shot for Chorus of "${title}". Consistent Ingredient #1/#2 look, dynamic wind and glowing practical light reflections, heightened cinema energy, ${bible.cameraSignature}.`,
      },
      {
        id: 'hl-4',
        section: 'Bridge · 情绪转折留白',
        durationSec: 6,
        beatAnchor: '01:25 – 02:00',
        cameraMove: 'Slow silhouette pan',
        sceneBuilderCue: 'Scene Builder → Jump To 切入细腻空镜或剪影过渡',
        prompt: `Poetic atmospheric cutaway & silhouette transition for Bridge of "${title}". Matching color anchor (${bible.colorAnchor}), tactile environmental details echoing "${cleanImagery}", quiet emotional suspension.`,
      },
      {
        id: 'hl-5',
        section: 'Outro · 尾奏治愈收束',
        durationSec: 6,
        beatAnchor: '02:00 – End',
        cameraMove: 'Lingering slow pull-back',
        sceneBuilderCue: 'Scene Builder → 最终定格淡出，导出至 studio-render 合成完整音画',
        prompt: `Peaceful lingering pull-back outro shot for "${title}". Same Ingredient #1/#2 visual universe, soft golden-hour/nightfade glow, tranquil resolution, 35mm cinema finish.`,
      },
    ];
  }

  // full-narrative (8 shots)
  return [
    {
      id: 'full-1',
      section: '01 · Intro 序幕世界观',
      durationSec: 6,
      beatAnchor: '00:00 – 00:15',
      cameraMove: 'Wide establishing crane down',
      sceneBuilderCue: 'Ingredient #2 场景锚定建立整片色调',
      prompt: `Cinematic opening wide shot for "${title}". ${recipe.visualAtmosphere} (${cleanImagery}). ${bible.lightingStyle}, ${bible.cameraSignature}.`,
    },
    {
      id: 'full-2',
      section: '02 · Verse 1 主角登场',
      durationSec: 6,
      beatAnchor: '00:15 – 00:35',
      cameraMove: 'Medium tracking left-to-right',
      sceneBuilderCue: 'Scene Builder → Jump To 挂载 Ingredient #1 主角',
      prompt: `Character introduction shot for "${title}" Verse 1. Ingredient #1 walking through Ingredient #2 setting (${cleanImagery}), candid unposed realism, 35mm film grain.`,
    },
    {
      id: 'full-3',
      section: '03 · Pre-Chorus 情绪蓄力',
      durationSec: 5,
      beatAnchor: '00:35 – 00:50',
      cameraMove: 'Tight close-up slow push',
      sceneBuilderCue: 'Scene Builder → Jump To 推近眼部/手部微动作',
      prompt: `Intimate close-up building quiet anticipation for "${title}" Pre-Chorus. Exact Ingredient #1 continuity, shimmering light reflection, tactile depth of field.`,
    },
    {
      id: 'full-4',
      section: '04 · Chorus 1 首次爆发',
      durationSec: 8,
      beatAnchor: '00:50 – 01:20',
      cameraMove: 'Fluid 180-degree orbit',
      sceneBuilderCue: 'Scene Builder → 副歌高光落点，可复用于短视频切片',
      prompt: `Sweeping emotional chorus centerpiece for "${title}". Consistent Ingredient #1/#2 world, rich atmospheric motion, glowing highlights, ${bible.cameraSignature}.`,
    },
    {
      id: 'full-5',
      section: '05 · Verse 2 回忆与意象空镜',
      durationSec: 6,
      beatAnchor: '01:20 – 01:45',
      cameraMove: 'Macro slow drift',
      sceneBuilderCue: 'Scene Builder → 插入电影感环境意象镜头丰富剪辑节奏',
      prompt: `Poetic environmental B-roll vignette for "${title}" Verse 2. Symbolic details from "${cleanImagery}", exact palette (${bible.colorAnchor}), soft natural shadows.`,
    },
    {
      id: 'full-6',
      section: '06 · Bridge 戏剧张力转折',
      durationSec: 6,
      beatAnchor: '01:45 – 02:10',
      cameraMove: 'Dramatic low-angle slow tilt',
      sceneBuilderCue: 'Scene Builder → Jump To 光影对比增强，准备最后一次副歌',
      prompt: `Dramatic emotional turning point for "${title}" Bridge. Ingredient #1 framed in architectural light shaft within Ingredient #2 world, poignant stillness.`,
    },
    {
      id: 'full-7',
      section: '07 · Final Chorus 终极释放',
      durationSec: 8,
      beatAnchor: '02:10 – 02:45',
      cameraMove: 'Dynamic sweeping pullback to wide',
      sceneBuilderCue: 'Scene Builder → 全片最高潮镜头，衔接尾奏',
      prompt: `Climactic final chorus sequence for "${title}". Full emotional release in Ingredient #1/#2 universe, luminous warm-cool balance, breathtaking cinema composition.`,
    },
    {
      id: 'full-8',
      section: '08 · Outro 电影余韵落幕',
      durationSec: 6,
      beatAnchor: '02:45 – End',
      cameraMove: 'Static poetic wide fade',
      sceneBuilderCue: 'Scene Builder → Extend 留白收尾，预留 DAVYLAB 出品致谢字幕区',
      prompt: `Quiet poetic closing shot for "${title}" Outro. Lingering wide frame of "${cleanImagery}", gentle dying light, timeless 35mm cinema ending.`,
    },
  ];
}

export function buildAllInOneFlowVideoPackage(
  project: CreatorProject,
  tier: MvTierMode,
  quality: VeoQualityMode
): string {
  const bible = project.visualBible || buildVisualBible(project);
  const totalCredits = estimateProjectVideoCredits(project.shots, quality);
  const totalSec = project.shots.reduce((a, b) => a + b.durationSec, 0);
  const lines = [
    `=== GOOGLE FLOW / VEO 专业视频制作指令包 ===`,
    `作品：《${project.title || '未命名曲目'}》 · ${formatWorkCredit(project.artistName)}`,
    `制作档位：${tier} ｜ 渲染质量：${quality === '360p-draft' ? '360p 省分试拍 (~1分/秒)' : '720p 正片成片 (~3分/秒)'}`,
    `镜头总时长：${totalSec}s ｜ 预估 Flow 视频积分：~${totalCredits} Credits`,
    ``,
    `--- STEP A: 先在 Flow / Imagen 生成 2 张 Ingredients 视觉母版图（锁死人物与画风一致） ---`,
    `[Ingredient #1 主体参考] ${bible.protagonistPrompt}`,
    `[Ingredient #2 场景参考] ${bible.environmentPrompt}`,
    `[色卡与布光锚点] ${bible.colorAnchor} | ${bible.lightingStyle}`,
    ``,
    `--- STEP B: 在 Flow Scene Builder 按时间轴逐镜生成（建议先 360p 试拍，满意再切 720p） ---`,
    ...project.shots.map(
      (s, i) =>
        `[Shot ${i + 1} · ${s.section}] (${s.durationSec}s | ${s.beatAnchor || '按节拍对齐'})\n` +
        `Scene Builder 衔接：${s.sceneBuilderCue || 'Jump To 承接上一镜光影'}\n` +
        `Prompt: ${s.prompt}`
    ),
  ];
  return lines.join('\n\n');
}
