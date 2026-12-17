import { jsonResponse, type MusicApiEnv } from './musicApi';

export type CreatorAiProvider = 'gemini' | 'deepseek';

interface CreatorAiRequestBody {
  action:
    | 'plan'
    | 'revise'
    | 'poster'
    | 'trend-analyze'
    | 'song-dna'
    | 'album-plan'
    | 'album-benchmark'
    | 'field-assist'
    | 'artist-persona';
  provider: CreatorAiProvider;
  apiKey?: string;
  model?: string;
  payload: Record<string, unknown>;
}

function stripJsonFence(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (fenced ? fenced[1] : trimmed).trim();
}

async function callGeminiJson(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const safeModel = (model || 'gemini-2.5-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    safeModel
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.72,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API 错误 (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini 未返回有效文本内容');
  return text;
}

async function callDeepSeekJson(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const safeModel = (model || 'deepseek-chat').trim();
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: safeModel,
      temperature: 0.72,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`DeepSeek API 错误 (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('DeepSeek 未返回有效文本内容');
  return text;
}

function buildPromptsForAction(
  action: CreatorAiRequestBody['action'],
  payload: Record<string, unknown>
) {
  if (action === 'plan') {
    const isDemo = payload.songLengthMode === 'demo';
    const lengthRule = isDemo
      ? '本次用户显式要求【短版 Demo 模式（1:00–1:30）】：输出精炼的 [Verse 1] -> [Pre-Chorus] -> [Chorus] -> [Outro] 结构即可（约 10–14 行可唱词）。'
      : '本次为默认【完整商业单曲模式（目标时长 3:20–3:55，严禁做成 1 分多钟的短版/Demo）】：必须写满完整双循环全曲结构 [Verse 1] -> [Pre-Chorus 1] -> [Chorus 1] -> [Verse 2] -> [Pre-Chorus 2] -> [Chorus 2] -> [Bridge] -> [Final Chorus] -> [Outro]，有效演唱歌词行数必须达到 24–34 行，且 englishStylePrompt 中必须包含完整器乐间奏（instrumental interlude）、情绪递进与 15 秒自然尾奏，确保 Flow Music 一次成曲达到 3 分 20 秒以上！';

    const systemPrompt = `你是拥有 15 年唱片工业经验的华语及国际流行音乐总制作人兼编曲总监。你的任务绝不是“随机拼凑标签”，而是从一首真正可发行音乐作品的专业角度，把用户的一句话灵感打磨成高完成度、高命中率、可直接交给 Google Flow Music (Lyria 3.5) 一次成曲的专业制作方案。

【必须遵守的音乐制作专业准则】
1. 时长与完整曲式硬指标：${lengthRule}
2. 具体编曲与配器层次（严禁空泛词）：englishStylePrompt 中禁止只写 "nice music / emotional" 等无效空话；必须明确写出主奏乐器、低频与鼓组进入时机、间奏乐器独奏、音色质感、拍号/节奏律动、人声唱腔技巧（如胸声/轻气声、贴耳感、清晰中文咬字）以及混音空间感（clean mix, controlled plate reverb）。
3. 真实作词工艺：拒绝“星辰大海、时光荏苒”等 AI 套话堆砌！用贴近用户想法的具体生活细节写词，每句字数与气口适合真实演唱，副歌首句必须具备强记忆点（Hook），押韵自然。
4. 纯音乐严格隔离：若用户要求纯音乐/BGM/无人声，vocalType 必须为 "instrumental"，lyrics 必须为 ""，且 englishStylePrompt 必须写明 "strictly instrumental, no vocals"。
5. 版权防拦截：严禁在 englishStylePrompt 或 lyrics 中出现任何真实歌手名或已有歌曲原词（若用户提到某歌手，请精准拆解其音乐年代、配器与唱腔特征）。
6. 只输出合法 JSON，不要输出任何额外说明文字。

输出 JSON 结构：
{
  "title": "有唱片感且紧扣主题的歌名",
  "recipeId": "rainy-mandopop | midnight-lofi | sunset-citypop | guofeng-mist | travel-folk | short-video-beat 六选一",
  "vocalType": "female | male | duet | instrumental",
  "tempoLevel": "slow | gentle | upbeat | energetic",
  "moodText": "精准情绪定位（中文，15字内）",
  "coreImagery": "核心视觉与生活细节意象（中文）",
  "spiritNote": "歌曲最打动人的精神内核（中文，用于单曲发行与推广海报）",
  "lyrics": "${isDemo ? '精炼可唱 Demo 歌词（含 [Verse 1]/[Pre-Chorus]/[Chorus]/[Outro]；纯音乐则留空字符串）' : '完整 3:20–3:55 商业单曲结构化歌词（必须含 [Verse 1]/[Pre-Chorus 1]/[Chorus 1]/[Verse 2]/[Pre-Chorus 2]/[Chorus 2]/[Bridge]/[Final Chorus]/[Outro]，24–34 行真实可唱词；纯音乐则留空字符串）'}",
  "englishStylePrompt": "可直接驱动 Lyria 3.5 的高水准英文制作指令（包含具体曲风年代、完整时长编曲推进与间奏、主奏与铺底乐器进出层次、唱腔细节与干净混音要求）",
  "qcReview": {
    "passed": true,
    "summary": "从专业制作人视角给出1句质检结论（覆盖主题贴合、完整时长结构、副歌Hook强度与可唱性）",
    "suggestions": ["1-2条具体可执行的制作人建议（中文）"]
  }
}`;

    const userPrompt = `用户的一句话灵感：${String(payload.userIdea || '')}
作品署名：${String(payload.artistName || 'By DAVYLAB')}
时长规格：${isDemo ? '短版 Demo（1:00–1:30）' : '完整商业单曲（3:20–3:55，默认完整版）'}
请以“打造一首真正值得循环的单曲作品”的标准，深度精修并输出完整 JSON 制作方案。`;

    return { systemPrompt, userPrompt };
  }

  if (action === 'revise') {
    const systemPrompt = `你是资深唱片制作人与混音师。用户已经用 Flow Music 生成了一版歌曲，并按音乐行业 5 维标准（抓耳度、词曲咬字、编曲层次、嗓音/主奏质感、听感干净度）打了分、勾选了问题并写了主观感受。
你的任务：保住原曲好的旋律骨架，只针对失分项和用户痛点，给出精准、有效、Flow Music 听得懂的定向精修指令（避免推倒重写导致跑偏）。
只输出合法 JSON：
{
  "diagnosisZh": "用专业但好懂的1-2句中文诊断：点明当前版本的核心短板以及本次精修的发力点",
  "revisionCommand": "一段清晰、具体、可直接粘贴到 Flow Music 对话框的英文精修指令（使用精准的编曲/演唱/混音指令，例如收紧前奏、增强副歌弦乐推力、提升人声干声清晰度、柔化鼓组动态、优化尾奏渐弱等）"
}`;
    const userPrompt = `当前歌曲与 5 维评审数据：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  if (action === 'trend-analyze') {
    const systemPrompt = `你是拥有全球流媒体发行视野的音乐榜单数据总监与 A&R 策略师。你会收到来自 Apple Music / Deezer / 网易云多个真实流行榜单的最新曲目样本，以及用户的 Flow Music Plus 10,000 月度积分剩余额度。
你的任务是做深度流行趋势综合分析，并产出可直接落地到 Flow Music (Lyria) 与 Flow Video (Veo) 的原创爆款策划提案（既有冲榜潜力单曲，也有适合专辑/歌单矩阵的 EP 企划）。
规则：
1. 禁止抄袭具体热歌或输出真实歌手名，只提炼可复用的曲风融合、BPM 区间、前 8 秒 Hook 策略、情绪共鸣切口。
2. 结合用户剩余 Flow 积分合理估算每个提案的预算（单曲+宣传片约 65-120 分；6-8 首专辑约 480-720 分）。
3. 只输出合法 JSON：
{
  "summary": "2-3句直击要害的当下流行趋势综合研判（中文，高级专业、无废话）",
  "hotGenres": ["3-5个当下飙升曲风标签"],
  "moodKeywords": ["4-6个高频情绪切口词"],
  "bpmSweetSpot": "如 84–108 BPM（中板律动+深夜抒情双高峰）",
  "shortVideoHookRule": "1句具体的抖音/视频号/Reels 前8秒抓耳与视觉留存策略",
  "proposals": [
    {
      "id": "prop_1",
      "kind": "single | album",
      "title": "极具唱片感与点击欲望的原创企划名",
      "hookAngle": "1句核心记忆点/切入角度",
      "genre": "精准曲风描述",
      "recipeId": "rainy-mandopop | midnight-lofi | sunset-citypop | guofeng-mist | travel-folk | short-video-beat",
      "bpmRange": "如 92 BPM",
      "mood": "情绪标签",
      "targetPlatforms": ["抖音", "小红书", "视频号"],
      "rationale": "为什么现在做这个赛道最容易出圈",
      "seedIdea": "可直接喂给 AI 制作台立项的一段完整创意描述（60字以内）",
      "estimatedCredits": 85
    }
  ]
}
请输出 3 条差异化提案（建议 2 条 single + 1 条 album）。`;
    const userPrompt = `最新流行榜单采样数据与积分状态：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  if (action === 'song-dna') {
    const systemPrompt = `你是资深音乐制作人，负责对一首热门参考歌曲做「去版权化爆款基因拆解」，将其转化为一首 100% 原创、不被 Flow Music 拦截的完整商业单曲企划（默认目标时长 3:20–3:55，不要写一分钟短 Demo）。
严禁在输出中出现原歌手名、原歌名或原歌词！只提炼其情绪结构、配器光谱、BPM 律动、人声气质与视觉美学，生成全新原创企划。
只输出合法 JSON：
{
  "title": "全新原创歌名",
  "recipeId": "rainy-mandopop | midnight-lofi | sunset-citypop | guofeng-mist | travel-folk | short-video-beat",
  "vocalType": "female | male | duet | instrumental",
  "tempoLevel": "slow | gentle | upbeat | energetic",
  "moodText": "情绪定位（15字内）",
  "coreImagery": "全新原创画面意象",
  "spiritNote": "全新精神内核",
  "referenceSourceNote": "不含真名的纯音乐学参考描述（如：90年代港台吉他抒情骨架+现代低保真鼓组+贴耳气声叙事）",
  "userIdea": "完整原创企划一句话摘要",
  "lyrics": "全新原创完整版结构化歌词（必须含 [Verse 1]/[Pre-Chorus 1]/[Chorus 1]/[Verse 2]/[Pre-Chorus 2]/[Chorus 2]/[Bridge]/[Final Chorus]/[Outro]，24–32 行足量可唱词以保证 3:20+ 完整时长）",
  "englishStylePrompt": "可直接驱动 Flow Music (Lyria) 的专业英文完整单曲制作指令（含间奏与完整动态弧线，绝对不含真名）"
}`;
    const userPrompt = `待拆解爆款基因的参考曲目信息：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  if (action === 'album-plan') {
    const systemPrompt = `你是独立唱片厂牌总监，负责为一个主题一次性企划一张完整概念专辑 / EP（6~8 首曲目），实现音乐情绪曲线统一、视觉母版（Flow Veo Ingredients）统一、Flow Music Plus 积分高效利用。
规则：
1. 曲目必须有起承转合角色分配（opener 开场定调 -> lead-single 主打冲榜 -> deep-cut 叙事深化 -> interlude 器乐过渡 -> closer 治愈落幕）。
2. 每首曲目给出精准的中文创意、副歌 Hook 概念、BPM、配方与人声类型，且视觉母版（visualBible）要能让整张专辑的封面、宣传片与 MV 保持电影级统一质感。
3. 严禁出现真实歌手名，只输出合法 JSON：
{
  "title": "高级有唱片感的专辑名",
  "subtitle": "英文副标题（如 LATE NIGHT TAPE VOL.01）",
  "concept": "专辑核心世界观与企划阐述（2句话）",
  "targetAudience": "目标听众与社媒场景",
  "visualStyleNote": "整张专辑统一的胶片/色彩/视觉语言",
  "visualBible": {
    "artDirection": "英文艺术指导总纲",
    "protagonistPrompt": "英文 Flow Ingredient #1 视觉主体参考图提示词",
    "environmentPrompt": "英文 Flow Ingredient #2 场景参考图提示词",
    "colorAnchor": "统一色卡锚点",
    "lightingStyle": "布光质感",
    "cameraSignature": "镜头与胶片质感"
  },
  "tracks": [
    {
      "trackNumber": 1,
      "title": "歌名",
      "role": "opener | lead-single | deep-cut | interlude | closer",
      "mood": "情绪词",
      "bpm": 88,
      "recipeId": "rainy-mandopop | midnight-lofi | sunset-citypop | guofeng-mist | travel-folk | short-video-beat",
      "vocalType": "female | male | duet | instrumental",
      "briefIdea": "该曲目核心创意（35字内）",
      "hookConcept": "该曲目副歌抓耳设计"
    }
  ]
}`;
    const userPrompt = `专辑企划主题与要求：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  if (action === 'album-benchmark') {
    const systemPrompt = `你是顶级唱片公司 A&R 总监与流媒体发行数据分析师。你会收到一位标杆歌手的真实热门曲目、所属专辑与榜单收听热度（heatScore / rank / 粉丝基数）。
你的任务：分析为什么这张/这些专辑能获得高收听、高复听率，特别是**跨曲风混搭的结构配比**（真实精品个人专辑通常不是单一风格，而是用不同曲风兼顾主打冲榜、短视频扩散、情感共鸣与音乐格调），并产出一套 100% 原创、去版权化（绝对不能出现原歌手名与原歌名）的跨曲风精品专辑企划配方。
只输出合法 JSON：
{
  "benchmarkSummary": "2-3句深度 A&R 研判：解析其高收听密码与受众留存结构",
  "genreMix": [
    { "genre": "曲风名（如 都市抒情抒情/R&B/复古律动/独立民谣/洗脑电子等）", "ratioPct": 35, "role": "在整张专辑里承担的商业或艺术作用" }
  ],
  "hitFormula": ["3条可复用的高收听制作法则"],
  "recommendedAlbum": {
    "title": "全新原创精品专辑名",
    "subtitle": "英文副标题",
    "concept": "专辑核心主题与听感设计",
    "moodImagery": "整体意境画面",
    "recommendedTheme": "vinyl-noir | sunlit-press | tape-studio | celadon-mist",
    "palette": { "primary": "#d4a359", "secondary": "#4f6d63", "surface": "#141311", "ink": "#f2ede4" },
    "tracks": [
      {
        "trackNumber": 1,
        "title": "原创歌名",
        "role": "opener | lead-single | deep-cut | interlude | closer",
        "genreLabel": "该曲独立曲风标签（每首歌允许不同曲风）",
        "recipeId": "rainy-mandopop | midnight-lofi | sunset-citypop | guofeng-mist | travel-folk | short-video-beat",
        "mood": "情绪词",
        "bpm": 90,
        "vocalType": "female | male | duet | instrumental",
        "briefIdea": "具体创意",
        "hookConcept": "高收听抓耳副歌设计"
      }
    ]
  }
}`;
    const userPrompt = `标杆歌手与热度采样数据：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  if (action === 'field-assist') {
    const systemPrompt = `你是独立唱片厂牌创意总监，为音乐制作人提供单项精细 AI 灵感协助。拒绝俗气 AI 套话，追求真实唱片工业高级审美。
根据 payload.fieldType 输出 3 个差异化高质量候选值（字符串或配色对象）。
只输出合法 JSON：
- 若 fieldType === "album-palette"：
{ "palettes": [{ "name": "方案名", "primary": "#...", "secondary": "#...", "surface": "#...", "ink": "#...", "recommendedTheme": "vinyl-noir | sunlit-press | tape-studio | celadon-mist" }] }
- 其他 fieldType（album-title | album-theme | album-mood | track-title | track-style | track-hook）：
{ "suggestions": ["候选1", "候选2", "候选3"] }`;
    const userPrompt = `当前上下文与待协助字段：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  if (action === 'artist-persona') {
    const systemPrompt = `你是虚拟明星经纪总监（DAVYLAB 厂牌），负责为一位签约 AI 歌手打造从始至终高度一致、稳定、有巨星辨识度的「固定角色档案」与「固定声纹 DNA」。
铁律：
1. 绝对不能在 englishAppearanceLock 或 englishVoiceDna 中出现任何真实明星真名（防止 Flow / Veo 版权拦截），必须转化为精确的面部几何特征、穿搭材质、发色发型、音域声带特质、共鸣腔与演唱咬字习惯。
2. 保证该歌手唱一整张不同曲风的专辑时，长相与声线依然一眼一耳认出是同一个人。
只输出合法 JSON：
{
  "stageBio": "2句明星人设简介（中文，有厂牌质感）",
  "signatureGenres": ["3-4个擅长曲风标签"],
  "appearanceSummaryZh": "固定外貌、发型、标志性穿搭与气质描述（中文）",
  "englishAppearanceLock": "固定用于 Google Flow Veo Ingredients 的英文人物外形锁词（年龄感、面容、发型、标志穿搭、35mm胶片真实质感）",
  "voiceSummaryZh": "固定声线特质描述（中文：音域、质感、咬字、情绪张力）",
  "englishVoiceDna": "固定用于 Google Flow Music (Lyria) 的英文声纹锁词（音色、胸声/气声比例、共鸣与混音贴耳感，绝对无真名）"
}`;
    const userPrompt = `待塑造的签约 AI 歌手基础信息：${JSON.stringify(payload)}`;
    return { systemPrompt, userPrompt };
  }

  const systemPrompt = `你是独立唱片厂牌视觉总监，负责把一首原创音乐作品的音乐调性、核心意象、歌词金句与精神内核，转化为 4 大平台的高级感视觉海报生图提示词（供用户直接发给 Gemini 或 ChatGPT 生图）。
要求：
1. 画面必须像真正的独立音乐单曲宣发大片，绝不能像廉价广告图。
2. 4 平台差异化构图：
   - wechat-greenbook（微信小绿书 3:4）：独立艺术杂志质感、克制留白、适合配歌词金句与慢阅读氛围。
   - xiaohongshu（小红书 3:4）：强第一眼情绪氛围钩子、通透光影、顶部留出标题呼吸区。
   - douyin（抖音 9:16）：电影纵深感竖屏、主体居中偏上、底部 25% 自然暗角避让文案栏。
   - instagram（Instagram 1:1）：英文提示词，独立黑胶唱片封套美学，高级胶片颗粒与极简排版。
3. 每张海报必须自然融入用户提供的完整署名（含 By DAVYLAB）。
4. 只输出合法 JSON：
{
  "posters": [
    { "platform": "wechat-greenbook", "promptForAi": "..." },
    { "platform": "xiaohongshu", "promptForAi": "..." },
    { "platform": "douyin", "promptForAi": "..." },
    { "platform": "instagram", "promptForAi": "..." }
  ]
}`;
  const userPrompt = `原创音乐作品详情：${JSON.stringify(payload)}`;
  return { systemPrompt, userPrompt };
}

export async function handleCreatorAiRequest(
  request: Request,
  env?: MusicApiEnv
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== '/api/creator/ai-refine') return null;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  try {
    const body = (await request.json()) as CreatorAiRequestBody;
    const provider: CreatorAiProvider = body.provider === 'deepseek' ? 'deepseek' : 'gemini';
    const userKey = (body.apiKey || '').trim();
    const resolvedKey =
      provider === 'gemini' ? userKey || (env?.GEMINI_API_KEY || '').trim() : userKey;

    if (!resolvedKey) {
      return jsonResponse(
        {
          ok: false,
          error:
            provider === 'deepseek'
              ? '请先在右上角「AI 引擎设置」中填入并保存 DeepSeek API Key'
              : '请先在右上角「AI 引擎设置」中填入并保存 Gemini API Key',
        },
        400
      );
    }

    const { systemPrompt, userPrompt } = buildPromptsForAction(body.action, body.payload || {});
    const rawText =
      provider === 'deepseek'
        ? await callDeepSeekJson(resolvedKey, body.model || 'deepseek-chat', systemPrompt, userPrompt)
        : await callGeminiJson(
            resolvedKey,
            body.model || 'gemini-2.5-flash',
            systemPrompt,
            userPrompt
          );

    const parsed = JSON.parse(stripJsonFence(rawText));
    return jsonResponse({
      ok: true,
      provider,
      model:
        body.model || (provider === 'deepseek' ? 'deepseek-chat' : 'gemini-2.5-flash'),
      data: parsed,
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      },
      500
    );
  }
}
