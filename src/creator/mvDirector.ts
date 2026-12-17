import {
  estimateProjectVideoCredits,
  formatArtistProducerCredit,
  stripArtistNamesForSafePrompt,
} from './presets';
import type {
  CreatorProject,
  FlowCreditLedger,
  MtvShotItem,
  MvDirectorConfig,
  MvTierMode,
  VeoQualityMode,
  VirtualArtist,
  VisualBible,
} from './types';

export interface MvScenePreset {
  id: string;
  num: string;
  name: string;
  tag: string;
  promptEn: string;
}

export interface MvVideoStylePreset {
  id: string;
  num: string;
  name: string;
  tag: string;
  promptEn: string;
}

export interface CharacterRegionPreset {
  id: string;
  name: string;
  promptEn: string;
}

export interface CharacterArchetypePreset {
  id: string;
  name: string;
  genderHint: string;
  promptEn: string;
}

export interface MicroExpressionPreset {
  id: string;
  name: string;
  fitSection: string;
  descZh: string;
  promptEn: string;
}

export const MV_SCENES_12: MvScenePreset[] = [
  {
    id: 'midnight-rain-alley',
    num: '01',
    name: '午夜雨巷与便利店暖光',
    tag: '都市抒情',
    promptEn:
      'Rain-slicked midnight East Asian city alley with warm amber convenience store glow reflecting on wet asphalt, misted streetlamps',
  },
  {
    id: 'sunset-coastal-highway',
    num: '02',
    name: '日落沿海高架与复古敞篷',
    tag: 'City-Pop',
    promptEn:
      'Golden-hour coastal elevated highway overlooking ocean horizon, vintage convertible parked in warm tangerine sunset breeze',
  },
  {
    id: 'velvet-spotlight-theater',
    num: '03',
    name: '红丝绒复古剧场与聚光灯',
    tag: '欧美巨星',
    promptEn:
      'Grand vintage crimson-velvet theater stage with single dramatic overhead tungsten spotlight cutting through gentle atmospheric haze',
  },
  {
    id: 'neon-rooftop-skyline',
    num: '04',
    name: '霓虹摩天楼天台夜景',
    tag: 'Dark R&B',
    promptEn:
      'High-rise metropolitan rooftop at midnight surrounded by soft bokeh skyscraper lights, architectural concrete edge and night wind',
  },
  {
    id: 'misty-oriental-courtyard',
    num: '05',
    name: '烟雨江南庭院与水墨雾林',
    tag: '东方国风',
    promptEn:
      'Misty rain-washed oriental timber courtyard and bamboo ink-wash forest, soft lantern glow reflected on still rain pond',
  },
  {
    id: 'analog-recording-studio',
    num: '06',
    name: '复古模拟黑胶录音棚',
    tag: '唱作质感',
    promptEn:
      'Warm wood-paneled analog recording studio with vintage brass condenser microphone, reel-to-reel tape machine and soft desk lamps',
  },
  {
    id: 'brutalist-warehouse-beams',
    num: '07',
    name: '粗野派工业仓库与体积光',
    tag: '舞曲高燃',
    promptEn:
      'Raw brutalist concrete warehouse pierced by sharp architectural volumetric light shafts and drifting stage mist',
  },
  {
    id: 'sun-island-coastline',
    num: '08',
    name: '夏日海岛白沙滩与琥珀浪',
    tag: '青春热歌',
    promptEn:
      'Sun-drenched tropical island white beach at late afternoon, shimmering golden sea spray and breezy sunlit horizon',
  },
  {
    id: 'parisian-sunlit-loft',
    num: '09',
    name: '法式落地窗留白公寓',
    tag: '独立民谣',
    promptEn:
      'Minimalist sunlit loft apartment with tall French windows, warm afternoon shadow patterns across linen curtains and vintage vinyl shelf',
  },
  {
    id: 'late-subway-tunnel',
    num: '10',
    name: '凌晨地铁车厢与流动灯影',
    tag: '故事反转',
    promptEn:
      'Quiet late-night subway car gliding through glowing tunnel lights, cinematic reflection on train window glass',
  },
  {
    id: 'cyber-urban-crosswalk',
    num: '11',
    name: '雨夜潮流街头与霓虹十字路口',
    tag: '洗脑流量',
    promptEn:
      'Stylish rain-kissed downtown neon crosswalk at night, crisp editorial street fashion reflections on glossy pavement',
  },
  {
    id: 'nordic-snow-horizon',
    num: '12',
    name: '北欧雪山旷野与极光暮色',
    tag: '史诗副歌',
    promptEn:
      'Vast Nordic twilight mountain highway with snow-dusted peaks, dramatic silver-blue dusk sky and cinematic epic scale',
  },
];

export const MV_VIDEO_STYLES_12: MvVideoStylePreset[] = [
  {
    id: 'kodak-35mm-cinema',
    num: '01',
    name: '35mm 柯达胶片文艺片',
    tag: '去AI首选',
    promptEn: '35mm Kodak Portra 400 cinema film stock, organic fine grain, natural skin texture, unpolished cinema realism',
  },
  {
    id: 'wong-kar-wai-step',
    num: '02',
    name: '王家卫抽帧霓虹暗房',
    tag: '极致氛围',
    promptEn: 'Wong Kar-wai inspired step-printing motion blur, lush amber and deep emerald film grading, poetic handheld intimacy',
  },
  {
    id: 'anamorphic-blockbuster',
    num: '03',
    name: '好莱坞 2.39:1 变形宽银幕',
    tag: '电影大片',
    promptEn: 'Anamorphic 2.39:1 widescreen blockbuster cinematography, subtle horizontal lens flares, sweeping depth of field',
  },
  {
    id: 'vogue-editorial',
    num: '04',
    name: 'Vogue 时尚杂志高定大片',
    tag: '高级造型',
    promptEn: 'High-fashion editorial film cinematography, sculpted studio key lighting, crisp couture fabric detail, refined color palette',
  },
  {
    id: 'y2k-vhs-camcorder',
    num: '05',
    name: 'Y2K 复古 DV / VHS 手持',
    tag: '千禧怀旧',
    promptEn: 'Authentic late-90s/Y2K handheld camcorder aesthetic, warm analog chroma softness, intimate candid music-video home-tape vibe',
  },
  {
    id: 'noir-luxury-chiaroscuro',
    num: '06',
    name: '黑金奢华明暗对照',
    tag: '巨星气场',
    promptEn: 'Noir luxury chiaroscuro cinematography, deep velvet shadows with warm brushed-gold rim light, magnetic superstar framing',
  },
  {
    id: 'kinetic-viral-cut',
    num: '07',
    name: '高能短视频快切卡点风',
    tag: '高转发',
    promptEn: 'Kinetic beat-synced music video cinematography, dynamic speed-ramp camera whip-pans and crisp rhythm-locked framing',
  },
  {
    id: 'a24-architectural',
    num: '08',
    name: 'A24 极简建筑留白美学',
    tag: '高级耐看',
    promptEn: 'A24 minimalist architectural cinematography, symmetrical geometric framing, generous negative space, restrained matte tones',
  },
  {
    id: 'japanese-airy-pastel',
    num: '09',
    name: '日系清透空气感胶片',
    tag: '青春治愈',
    promptEn: 'Airy Japanese sunlit film aesthetic, luminous soft cyan-ivory highlights, breezy nostalgic youth movie texture',
  },
  {
    id: 'modern-luminous-anime',
    num: '10',
    name: '现代唯美光影动漫（新海诚风）',
    tag: '唯美动漫',
    promptEn: 'High-budget modern theatrical anime cinematography, breathtaking luminous sky reflections, hand-painted atmospheric lighting, crisp expressive character animation',
  },
  {
    id: 'cyber-stylized-anime',
    num: '11',
    name: '暗黑潮酷现代剧场动漫',
    tag: '现代动漫',
    promptEn: 'Stylized modern 2.5D painterly theatrical animation (Arcane / cyberpunk anime craftsmanship), bold tactile brushstrokes and dramatic rim lighting',
  },
  {
    id: 'silver-halide-bw',
    num: '12',
    name: '黑白银盐高反差艺术片',
    tag: '永恒经典',
    promptEn: 'Classic silver-halide monochrome black-and-white 35mm cinema, rich tonal contrast, timeless sculptural lighting on face and hands',
  },
];

export const CAST_MODES_5: Array<{
  id: MvDirectorConfig['castMode'];
  name: string;
  desc: string;
  promptEn: string;
}> = [
  {
    id: 'solo',
    name: '单人巨星独角戏',
    desc: '全片聚焦固定数字人主唱表现力',
    promptEn: 'Solo spotlight performance centered exclusively on the locked lead artist',
  },
  {
    id: 'duet-romance',
    name: '双人情感对手戏',
    desc: '主唱 + 搭档/恋人眼神拉扯与擦肩',
    promptEn: 'Intimate two-character narrative interaction between the locked lead artist and a charismatic co-star, poignant eye-contact tension',
  },
  {
    id: 'band-live',
    name: '主唱 + 复古现场乐队',
    desc: '吉他/鼓手/键盘同框演出质感',
    promptEn: 'Locked lead artist performing front-and-center backed by atmospheric live indie band (guitarist, drummer, vintage keys) in soft focus',
  },
  {
    id: 'dance-crew',
    name: '主唱 + 潮流伴舞群像',
    desc: '欧美流行/洗脑热歌炸场高转发',
    promptEn: 'Locked lead artist commanding center stage framed by synchronized stylish contemporary backup dancers in dynamic formation',
  },
  {
    id: 'mirror-dual',
    name: '双主角跨时空镜像叙事',
    desc: '现实主唱与回忆自我双线穿插',
    promptEn: 'Poetic dual-timeline visual storytelling contrasting the locked lead artist in present performance and nostalgic memory reflections',
  },
];

export const REGION_STYLES_5: CharacterRegionPreset[] = [
  {
    id: 'east-asian',
    name: '亚洲电影脸（东亚/华语）',
    promptEn: 'East Asian cinematic natural facial features, refined bone structure',
  },
  {
    id: 'european',
    name: '欧洲古典雕塑脸',
    promptEn: 'European high-fashion editorial features, sculpted classic profile',
  },
  {
    id: 'americas',
    name: '美洲多元巨星脸',
    promptEn: 'Americas charismatic international pop-star features, warm sun-kissed magnetic presence',
  },
  {
    id: 'classic-anime',
    name: '唯美二次元动漫',
    promptEn: 'Exquisite high-detail 2D theatrical anime character design with expressive luminous eyes',
  },
  {
    id: 'modern-anime',
    name: '现代高精度 2.5D/3D 动漫',
    promptEn: 'Modern stylized 2.5D/3D painterly cinematic anime character with tactile fabric and expressive facial rig',
  },
];

export const CHARACTER_ARCHETYPES_8: CharacterArchetypePreset[] = [
  {
    id: 'elegant-scholar-male',
    name: '儒雅清冷书卷帅哥',
    genderHint: '男',
    promptEn: 'refined intellectual handsome male artist, calm gentlemanly poise, tailored coat and subtle silver spectacles',
  },
  {
    id: 'athletic-charisma-male',
    name: '健壮荷尔蒙硬朗型男',
    genderHint: '男',
    promptEn: 'athletic sculpted handsome male artist with strong shoulder line, fitted structured open-collar shirt or sleeveless stage tailoring, confident masculine charisma',
  },
  {
    id: 'street-youth-male',
    name: '青春潮酷少年感帅哥',
    genderHint: '男',
    promptEn: 'youthful stylish handsome male vocalist, effortless urban layered streetwear, fresh magnetic energy',
  },
  {
    id: 'youth-fresh-female',
    name: '清纯青春氧气美女',
    genderHint: '女',
    promptEn: 'fresh youthful radiant female artist, breezy natural makeup, candid sunlit first-love charm',
  },
  {
    id: 'couture-diva-female',
    name: '冷艳高定超模御姐',
    genderHint: '女',
    promptEn: 'poised regal high-fashion female superstar, sculptural tailoring, commanding runway confidence',
  },
  {
    id: 'fiery-glam-female',
    name: '性感火辣氛围美女',
    genderHint: '女',
    promptEn: 'captivating glamorous female pop star, voluminous glossy waves, couture off-shoulder fitted stage silhouette, bold expressive red-lip allure',
  },
  {
    id: 'anime-poetic-lead',
    name: '日系唯美动漫主角',
    genderHint: '动漫',
    promptEn: 'poetic theatrical anime music protagonist, wind-swept detailed hair strands, delicate expressive anime face',
  },
  {
    id: 'anime-modern-rebel',
    name: '现代赛博酷飒动漫主角',
    genderHint: '现代动漫',
    promptEn: 'edgy modern stylized anime performer, sleek futuristic urban jacket, vivid cinematic rim highlights',
  },
];

/**
 * Compliance-safe allure levels: delivers genuine visual magnetism & high scroll-stopping appeal
 * using editorial fashion cinematography vocabulary without triggering Flow/Veo safety rejections.
 */
export const ALLURE_LEVELS_3: Array<{
  id: MvDirectorConfig['allureLevel'];
  name: string;
  desc: string;
  promptEn: string;
}> = [
  {
    id: 'clean',
    name: '清爽克制（青春 / 儒雅）',
    desc: '自然干净日常高定剪裁，主打氛围与故事感',
    promptEn: 'tasteful understated wardrobe, clean editorial poise, natural approachable charm',
  },
  {
    id: 'sultry',
    name: '氛围微醺性感（高级纯欲）',
    desc: '锁骨暖光、丝绸/露肩剪裁、慵懒近景回眸拉扯感',
    promptEn:
      'tasteful editorial sensuality, soft tungsten highlights along collarbone and jawline, silk draped evening styling, tousled hair strands, magnetic slow-burn eye contact',
  },
  {
    id: 'fiery',
    name: '舞台火辣高张力（合规高转化吸睛）',
    desc: '逆光曲线剪影、高定热舞剪裁、水雾微汗光泽与强烈节奏张力',
    promptEn:
      'high-fashion pop-diva stage magnetism, dramatic backlit silhouette accentuating confident athletic posture, couture fitted stage styling, luminous mist-kissed skin sheen, rhythmic shoulder and hip groove with intense camera chemistry (PG-13 editorial music video standard)',
  },
];

export const MICRO_EXPRESSIONS_6: MicroExpressionPreset[] = [
  {
    id: 'restrained-longing',
    name: '欲言又止 · 克制深情',
    fitSection: '主歌 / 前奏',
    descZh: '视线先垂落 → 轻吸气肩部微抬 → 下颌微紧 → 缓缓抬眸直视镜头',
    promptEn:
      'Subtle lived-in micro-expressions: eyes briefly cast downward, gentle audible-looking inhale lifting shoulders slightly, delicate tension at jaw, then slow unhurried gaze rising into lens',
  },
  {
    id: 'sultry-glance',
    name: '微醺撩人 · 慵懒回眸',
    fitSection: 'R&B / 氛围性感',
    descZh: '半垂眼睑、自然缓慢眨眼、微微侧头、似笑非笑的克制唇角弧度',
    promptEn:
      'Magnetic subtle micro-expressions: heavy-lidded candid glance, slow natural blink, slight playful head tilt over shoulder, effortless understated half-smile with relaxed lips',
  },
  {
    id: 'tearful-climax',
    name: '眼眶泛红 · 真情爆发',
    fitSection: '催泪高潮副歌',
    descZh: '眉头细微蹙起、眼底映暖光泪意、高音自然闭眼微仰头与颈部发力',
    promptEn:
      'Deep authentic emotional micro-expressions: subtle furrowed brow, glistening emotional eyes catching warm key light, eyes closing naturally during vocal climax with gentle chin lift and visible neck vocal resonance',
  },
  {
    id: 'candid-smile',
    name: '松弛自然 · 瞬间偷笑',
    fitSection: '青春 / City-Pop',
    descZh: '微风拂发下意识抬手拨发、眼角真实笑纹、自然转头回避镜头',
    promptEn:
      'Spontaneous unscripted micro-expressions: hair brushing cheek in breeze, natural hand tucking hair, genuine micro-smile forming crinkles around eyes, candid glance slightly off-camera',
  },
  {
    id: 'superstar-aura',
    name: '巨星松弛 · 气场锁定',
    fitSection: '欧美天王 / 热歌',
    descZh: '下颌微扬、眼神稳锁镜头、随节拍精准点头律动与克制单侧挑眉',
    promptEn:
      'Effortless superstar micro-expressions: subtle confident chin lift, steady magnetic eye lock, rhythm-synced micro head nod, restrained knowing eyebrow raise',
  },
  {
    id: 'natural-singing',
    name: '真实演唱口型与换气',
    fitSection: '通用演唱防僵硬',
    descZh: '柔和连贯的唇部微动 + 乐句间可见自然换气，杜绝机械大张嘴',
    promptEn:
      'Authentic understated singing facial performance: soft natural lip and jaw articulation synced to lyrical phrasing, visible gentle breath pauses between phrases, zero exaggerated robotic mouth opening',
  },
];

export const ANTI_AI_REALISM_ANCHOR =
  'Anti-AI realism directive: natural irregular blink cadence, genuine skin pores and micro light-shifts across face, visible breathing chest/shoulder movement, candid handheld micro-breathing camera, strictly NO stiff mannequin stare or plastic CGI smoothness.';

export const DEFAULT_MV_DIRECTOR_CONFIG: MvDirectorConfig = {
  sceneId: MV_SCENES_12[0].id,
  videoStyleId: MV_VIDEO_STYLES_12[0].id,
  castMode: 'solo',
  coStarNote: '',
  regionStyleId: REGION_STYLES_5[0].id,
  archetypeId: CHARACTER_ARCHETYPES_8[0].id,
  allureLevel: 'sultry',
  leadMakeupWardrobe: '自然电影淡妆、微湿层次发丝、剪裁高级感长风衣配复古饰品',
  defaultMicroExpressionId: MICRO_EXPRESSIONS_6[0].id,
  antiAiRealismLock: true,
};

export function buildDirectorVisualBible(
  project: CreatorProject,
  artist?: VirtualArtist | null
): VisualBible {
  const cfg = project.mvDirector || DEFAULT_MV_DIRECTOR_CONFIG;
  const scene = MV_SCENES_12.find((s) => s.id === cfg.sceneId) || MV_SCENES_12[0];
  const style = MV_VIDEO_STYLES_12.find((s) => s.id === cfg.videoStyleId) || MV_VIDEO_STYLES_12[0];
  const region = REGION_STYLES_5.find((r) => r.id === cfg.regionStyleId) || REGION_STYLES_5[0];
  const arch = CHARACTER_ARCHETYPES_8.find((a) => a.id === cfg.archetypeId) || CHARACTER_ARCHETYPES_8[0];
  const allure = ALLURE_LEVELS_3.find((l) => l.id === cfg.allureLevel) || ALLURE_LEVELS_3[1];
  const cleanWardrobe = stripArtistNamesForSafePrompt(cfg.leadMakeupWardrobe || '');

  const protagonistPrompt = artist?.englishAppearanceLock
    ? `Visual Ingredient #1 (LOCKED ARTIST ${artist.stageName} / ${artist.consistencyCode}): ${stripArtistNamesForSafePrompt(artist.englishAppearanceLock)}. Regional & Archetype Calibration: ${region.promptEn}, ${arch.promptEn}. MV-Specific Styling & Allure: ${allure.promptEn}${cleanWardrobe ? `, styling notes: ${cleanWardrobe}` : ''}. ${style.promptEn}.`
    : `Visual Ingredient #1 (Lead Performer Lock): ${region.promptEn}, ${arch.promptEn}, ${allure.promptEn}${cleanWardrobe ? `, styling notes: ${cleanWardrobe}` : ''}. ${style.promptEn}.`;

  return {
    artDirection: `${style.name} (${style.promptEn}) set in ${scene.name}`,
    protagonistPrompt,
    environmentPrompt: `Visual Ingredient #2 (Scene Lock · ${scene.name}): ${scene.promptEn}. ${style.promptEn}. Consistent lighting temperature and architectural perspective across every shot.`,
    colorAnchor: `${style.tag} · ${scene.tag} 统一电影级色卡锚点`,
    lightingStyle: `${style.promptEn}`,
    cameraSignature: cfg.antiAiRealismLock
      ? `${style.promptEn}; ${ANTI_AI_REALISM_ANCHOR}`
      : style.promptEn,
  };
}

export function buildDirectorMvShots(
  project: CreatorProject,
  tier: MvTierMode,
  artist?: VirtualArtist | null
): MtvShotItem[] {
  const cfg = project.mvDirector || DEFAULT_MV_DIRECTOR_CONFIG;
  const scene = MV_SCENES_12.find((s) => s.id === cfg.sceneId) || MV_SCENES_12[0];
  const style = MV_VIDEO_STYLES_12.find((s) => s.id === cfg.videoStyleId) || MV_VIDEO_STYLES_12[0];
  const cast = CAST_MODES_5.find((c) => c.id === cfg.castMode) || CAST_MODES_5[0];
  const allure = ALLURE_LEVELS_3.find((l) => l.id === cfg.allureLevel) || ALLURE_LEVELS_3[1];
  const defaultExpr =
    MICRO_EXPRESSIONS_6.find((e) => e.id === cfg.defaultMicroExpressionId) || MICRO_EXPRESSIONS_6[0];
  const title = stripArtistNamesForSafePrompt(project.title || 'Untitled');
  const leadTag = artist
    ? `Locked Artist Ingredient #1 (${artist.stageName} / ${artist.consistencyCode})`
    : 'Locked Lead Performer (Ingredient #1)';
  const coStarClause =
    cfg.castMode !== 'solo' && cfg.coStarNote.trim()
      ? ` Co-star/Ensemble detail: ${stripArtistNamesForSafePrompt(cfg.coStarNote.trim())}.`
      : '';
  const antiAiClause = cfg.antiAiRealismLock ? ` ${ANTI_AI_REALISM_ANCHOR}` : '';

  const makePrompt = (shotRole: string, exprId: string, motion: string) => {
    const expr = MICRO_EXPRESSIONS_6.find((e) => e.id === exprId) || defaultExpr;
    return `${shotRole} for "${title}". ${leadTag}. Cast setup: ${cast.promptEn}.${coStarClause} Scene: ${scene.promptEn}. Allure & presence: ${allure.promptEn}. Expression arc: ${expr.promptEn}. Camera: ${motion}. Visual Style: ${style.promptEn}.${antiAiClause}`;
  };

  if (tier === 'loop-ambient') {
    return [
      {
        id: 'dir-loop-1',
        section: `循环氛围主镜 · ${scene.name}`,
        durationSec: 8,
        beatAnchor: '00:00 – Full Track Loop',
        cameraMove: 'Locked cinema frame with gentle breathing parallax',
        sceneBuilderCue: '上传 Ingredient #1（主角定妆）+ #2（场景母版），无缝循环',
        microExpressionId: defaultExpr.id,
        prompt: makePrompt('Seamless 8s atmospheric loop shot', defaultExpr.id, 'gentle slow push-in with subtle natural wind motion'),
      },
    ];
  }

  if (tier === 'promo-teaser') {
    return [
      {
        id: 'dir-promo-1',
        section: '宣传片 01 · 前3秒微表情钩子特写',
        durationSec: 5,
        beatAnchor: 'Highlight +00s (Scroll-Stop Hook)',
        cameraMove: '50mm intimate slow push-in close-up',
        sceneBuilderCue: 'Ingredient #1 + #2 导入，以微表情眼神锁住前3秒完播',
        microExpressionId: cfg.allureLevel === 'clean' ? 'restrained-longing' : 'sultry-glance',
        prompt: makePrompt(
          'Scroll-stopping 5s opening close-up teaser shot',
          cfg.allureLevel === 'clean' ? 'restrained-longing' : 'sultry-glance',
          'intimate 50mm slow push-in focusing on eyes and micro-expressions'
        ),
      },
      {
        id: 'dir-promo-2',
        section: '宣传片 02 · 副歌高潮演艺爆发',
        durationSec: 5,
        beatAnchor: 'Highlight +05s (Chorus Peak)',
        cameraMove: 'Dynamic 120-degree orbit tracking',
        sceneBuilderCue: 'Scene Builder → Jump To 承接定妆与色调，卡准副歌第一拍',
        microExpressionId: cfg.allureLevel === 'fiery' ? 'superstar-aura' : 'tearful-climax',
        prompt: makePrompt(
          'Climactic 5s chorus performance highlight shot',
          cfg.allureLevel === 'fiery' ? 'superstar-aura' : 'tearful-climax',
          'sweeping fluid lateral orbit synchronized to beat'
        ),
      },
      {
        id: 'dir-promo-3',
        section: '宣传片 03 · 留白回眸落版（Produced by DAVYLAB）',
        durationSec: 5,
        beatAnchor: 'Highlight +10s (Endcard)',
        cameraMove: 'Poetic slow pull-back wide framing',
        sceneBuilderCue: 'Scene Builder → Extend 5s 上方留出干净标题与歌名区域',
        microExpressionId: 'candid-smile',
        prompt: makePrompt(
          'Lingering 5s endcard pull-back shot with upper-third negative space',
          'candid-smile',
          'graceful slow pull-back widening to show full scene atmosphere'
        ),
      },
    ];
  }

  // highlight-mv or full-narrative
  const baseShots: Array<{
    id: string;
    section: string;
    sec: number;
    beat: string;
    move: string;
    cue: string;
    exprId: string;
    role: string;
  }> = [
    {
      id: 'dir-mv-1',
      section: `01 · Intro 场景定调与主角入画（${scene.name}）`,
      sec: 6,
      beat: '00:00 – Intro',
      move: 'Wide establishing slow dolly-in',
      cue: 'Ingredient #1 + #2 建立全片电影光影基调',
      exprId: 'restrained-longing',
      role: 'Wide establishing opening cinema shot',
    },
    {
      id: 'dir-mv-2',
      section: '02 · Verse 1 主歌近景微表情演唱',
      sec: 6,
      beat: '00:18 – Verse 1',
      move: '50mm shallow-DOF candid handheld close-up',
      cue: 'Scene Builder → Jump To 保持角色脸部与妆造 100% 稳定，突出自然换气口型',
      exprId: 'natural-singing',
      role: 'Intimate verse singing performance close-up',
    },
    {
      id: 'dir-mv-3',
      section: '03 · Pre-Chorus 情绪拉扯与对手/环境互动',
      sec: 6,
      beat: '00:42 – Pre-Chorus',
      move: 'Medium tracking lateral glide',
      cue: 'Scene Builder → Jump To 引入多角色关系或眼神拉扯推进叙事',
      exprId: cfg.allureLevel === 'clean' ? 'candid-smile' : 'sultry-glance',
      role: 'Emotionally charged pre-chorus narrative medium shot',
    },
    {
      id: 'dir-mv-4',
      section: '04 · Chorus 副歌高潮主舞台释放',
      sec: 8,
      beat: '00:55 – Chorus Drop',
      move: 'Sweeping crane orbit around lead performer',
      cue: 'Scene Builder → 全片视觉核心，可同步截取作短视频爆款切片',
      exprId: cfg.allureLevel === 'fiery' ? 'superstar-aura' : 'tearful-climax',
      role: 'Iconic emotional chorus climax centerpiece shot',
    },
    {
      id: 'dir-mv-5',
      section: '05 · Bridge 情绪转折与电影感留白',
      sec: 6,
      beat: '01:45 – Bridge',
      move: 'Slow silhouette pan with rim light',
      cue: 'Scene Builder → Jump To 节奏放缓，突出氛围张力与呼吸感',
      exprId: 'restrained-longing',
      role: 'Poetic bridge silhouette & atmospheric transition shot',
    },
    {
      id: 'dir-mv-6',
      section: '06 · Outro 尾奏余韵与 DAVYLAB 出品落幕',
      sec: 6,
      beat: '02:20 – Outro',
      move: 'Lingering poetic pull-back to wide shot',
      cue: 'Scene Builder → Extend 收束淡出，保留 Produced by DAVYLAB 字幕区',
      exprId: 'candid-smile',
      role: 'Timeless lingering closing shot leaving clean upper editorial space',
    },
  ];

  const selected = tier === 'highlight-mv' ? baseShots.slice(0, 5) : baseShots;
  return selected.map((item) => ({
    id: item.id,
    section: item.section,
    durationSec: item.sec,
    beatAnchor: item.beat,
    cameraMove: item.move,
    sceneBuilderCue: item.cue,
    microExpressionId: item.exprId,
    prompt: makePrompt(item.role, item.exprId, item.move),
  }));
}

export interface OutputQcItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface OutputQcReport {
  score: number;
  passed: boolean;
  items: OutputQcItem[];
}

/**
 * Final Output Quality Gate — verifies audio/credits/character lock/micro-expression anti-AI
 * and Flow credit safety BEFORE final delivery.
 */
export function runOutputQualityGate(params: {
  project: CreatorProject;
  artist?: VirtualArtist | null;
  ledger: FlowCreditLedger;
  hasFinalAudio: boolean;
  quality: VeoQualityMode;
}): OutputQcReport {
  const { project, artist, ledger, hasFinalAudio, quality } = params;
  const items: OutputQcItem[] = [];
  const cfg = project.mvDirector;
  const estVideoCredits = estimateProjectVideoCredits(project.shots, quality);
  const remainingCredits = Math.max(0, ledger.monthlyLimit - ledger.usedCredits);

  // 1. Metadata & DAVYLAB producer credit
  const credit = formatArtistProducerCredit(artist, project.artistName);
  items.push({
    id: 'qc-meta',
    label: '曲目档案与厂牌署名',
    status: project.title.trim().length >= 2 ? 'pass' : 'fail',
    detail:
      project.title.trim().length >= 2
        ? `《${project.title}》 · ${credit}`
        : '请先完善正式单曲名称后再输出成品',
  });

  // 2. Final Audio Master check
  items.push({
    id: 'qc-audio',
    label: '完整音频母带就绪度',
    status: hasFinalAudio ? 'pass' : 'warn',
    detail: hasFinalAudio
      ? '已锁定定稿完整音频，可直接合成有声动态海报/宣传片/MV'
      : '尚未在 Stage 02 锁定完整音频（仍可先导出 Flow 视频指令包，建议随后回填完整曲）',
  });

  // 3. Digital Human Consistency Lock
  items.push({
    id: 'qc-character',
    label: '数字人固定角色与声纹一致性锁',
    status: artist ? 'pass' : 'warn',
    detail: artist
      ? `已锁定《${artist.stageName}》（${artist.consistencyCode}），全片人物与声线保持一致`
      : '未绑定固定签约 AI 歌手，建议在 Stage 01 绑定签约主唱以锁死全专形象与声纹',
  });

  // 4. Director Scene + Style Coverage
  const hasDirector = Boolean(cfg?.sceneId && cfg?.videoStyleId);
  items.push({
    id: 'qc-director',
    label: '导演级 12 场景 × 12 视觉风格配置',
    status: hasDirector ? 'pass' : 'warn',
    detail: hasDirector
      ? `已配置场景与电影美学风格，共 ${project.shots.length} 镜分镜已编译`
      : '尚未应用 12 场景 × 12 视频风格矩阵，建议一键生成导演级分镜',
  });

  // 5. Micro-Expression & Anti-AI Stiffness Guard
  const hasAntiAiInShots =
    Boolean(cfg?.antiAiRealismLock) &&
    project.shots.some((s) => /micro-expression|blink|breathing|Anti-AI/i.test(s.prompt));
  items.push({
    id: 'qc-micro-expr',
    label: '主角微表情与去 AI 呆板防僵硬校验',
    status: hasAntiAiInShots ? 'pass' : 'fail',
    detail: hasAntiAiInShots
      ? '已注入微表情动态弧线 + 自然眨眼/呼吸/真实口型物理锚点，杜绝僵硬 AI 脸'
      : '当前分镜缺少微表情与防呆板物理锚点，请点击「一键修复并应用导演分镜」',
  });

  // 6. Safety & Flow Plus Credit Budget Gate
  const combinedPrompts = project.shots.map((s) => s.prompt).join(' ');
  const hasRiskyRawWord = /(nude|naked|nsfw|porn|周杰伦|孙燕姿|rihanna|adele)/i.test(
    combinedPrompts
  );
  const budgetOk = estVideoCredits <= remainingCredits;
  items.push({
    id: 'qc-safety-budget',
    label: 'Flow 安全合规与 Plus 积分预算',
    status: hasRiskyRawWord ? 'fail' : budgetOk ? 'pass' : 'warn',
    detail: hasRiskyRawWord
      ? '检测到高风险敏感词或明星真名，请点击一键自动脱敏重写防止 Flow 拦截烧分'
      : `合规语法通过；本次预估消耗 ~${estVideoCredits} 分，当前 Plus 余额 ${remainingCredits.toLocaleString()} 分`,
  });

  const failCount = items.filter((i) => i.status === 'fail').length;
  const warnCount = items.filter((i) => i.status === 'warn').length;
  const score = Math.max(0, 100 - failCount * 24 - warnCount * 8);
  return {
    score,
    passed: failCount === 0 && score >= 76,
    items,
  };
}
