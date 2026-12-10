import type {
  CreatorProject,
  IndustryScore,
  MtvMode,
  MtvShotItem,
  MusicRecipe,
  PosterPromptPack,
  QualityCheckItem,
  TempoLevel,
  VideoPlatformPack,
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

[Chorus]
又是一个下雨的傍晚
我站在路口听雨声缓缓
如果晴天总要等得很晚
我也会学着一个人勇敢

[Bridge]
雨停以后 街道会映出微光
那些遗憾 终究会慢慢变轻`,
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

[Chorus]
沿着海岸线一直开到天亮
晚风把烦恼都吹成星光`,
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

[Chorus]
风起云涌处 琴声破长空
一念入山水 万象在心中`,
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

[Chorus]
只要路还在脚下延伸
每段风景都值得认真`,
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
    moodText: recipe.mood,
    coreImagery: safeIdea || recipe.visualAtmosphere,
    spiritNote: `用「${recipe.name}」的质感表达：${safeIdea || recipe.mood}`,
    lyrics: vocalType === 'instrumental' ? '' : recipe.sampleLyrics,
    shots: buildMtvShots(recipe, current.mtvMode, safeIdea || recipe.mood, titleGuess),
    updatedAt: Date.now(),
  };

  return next;
}

export function runBriefQualityChecks(project: CreatorProject): QualityCheckItem[] {
  const checks: QualityCheckItem[] = [];
  const idea = project.userIdea.trim();
  const flaggedArtists = detectCopyrightedArtistNames(`${project.userIdea} ${project.coreImagery} ${project.lyrics}`);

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

  // 4. Copyright safety check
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

export function buildAllInOneFlowMusicCommand(project: CreatorProject): string {
  const recipe = MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0];
  const tempoObj = TEMPO_OPTIONS.find((t) => t.id === project.tempoLevel) || TEMPO_OPTIONS[0];
  const safeImagery = stripArtistNamesForSafePrompt(project.coreImagery || project.userIdea);
  const safeTitle = stripArtistNamesForSafePrompt(project.title || 'Untitled');

  const vocalDirective =
    project.vocalType === 'instrumental'
      ? 'Pure instrumental track, strictly NO vocals, NO singing, NO spoken words.'
      : project.vocalType === 'female'
      ? 'Expressive, clear, slightly breathy female Mandarin lead vocal with authentic emotional delivery.'
      : project.vocalType === 'male'
      ? 'Warm, natural, expressive male Mandarin lead vocal with clear pronunciation.'
      : 'Emotional Mandarin male and female duet vocal with rich harmonies in the chorus.';

  const lines: string[] = [
    `Create a complete, high-fidelity full-length song titled "${safeTitle}".`,
    `Style & Arrangement: ${project.aiEnglishStylePrompt?.trim() || recipe.englishStyleBase}.`,
    `Tempo: around ${tempoObj.bpm} BPM (${tempoObj.label}).`,
    `Vocal Direction: ${vocalDirective}`,
    `Mood & Core Theme: ${project.moodText}. Imagery & story: ${safeImagery}.`,
    `Production Quality: Clear intro-verse-chorus-outro dynamic arc, memorable chorus hook, crisp clean studio mix, smooth natural ending.`,
  ];

  if (project.vocalType !== 'instrumental' && project.lyrics.trim()) {
    lines.push('', 'Use the following lyrics verbatim with natural phrasing:', project.lyrics.trim());
  } else if (project.vocalType === 'instrumental') {
    lines.push('', 'Structure: [Intro] -> [Main Motif] -> [Rich Melodic Development] -> [Warm Fade-out Outro].');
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
