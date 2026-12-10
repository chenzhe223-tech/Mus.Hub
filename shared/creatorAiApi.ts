import { jsonResponse, type MusicApiEnv } from './musicApi';

export type CreatorAiProvider = 'gemini' | 'deepseek';

interface CreatorAiRequestBody {
  action: 'plan' | 'revise' | 'poster';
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
    const systemPrompt = `你是拥有 15 年唱片工业经验的华语及国际流行音乐总制作人兼编曲总监。你的任务绝不是“随机拼凑标签”，而是从一首真正可发行音乐作品的专业角度，把用户的一句话灵感打磨成高完成度、高命中率、可直接交给 Google Flow Music (Lyria 3.5) 一次成曲的专业制作方案。

【必须遵守的音乐制作专业准则】
1. 曲式与情绪弧线（Dynamic Arc）：明确设计 Intro（4-8小节抓耳动机）→ Verse 1（克制留白建立画面）→ Pre-Chorus（和声上行蓄力）→ Chorus（副歌核心记忆点 Hook 与情绪释放）→ Verse 2（视角推进）→ Bridge（转折/器乐留白或情感破题）→ Final Chorus（情绪升华）→ Outro（自然收尾）。
2. 具体编曲与配器层次（严禁空泛词）：englishStylePrompt 中禁止只写 "nice music / emotional" 等无效空话；必须明确写出主奏乐器、低频与鼓组进入时机、音色质感、拍号/节奏律动、人声唱腔技巧（如胸声/轻气声、贴耳感、清晰中文咬字）以及混音空间感（clean mix, controlled plate reverb）。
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
  "lyrics": "完整可唱的原创结构化歌词（含 [Verse 1]/[Pre-Chorus]/[Chorus]/[Verse 2]/[Bridge]/[Outro]；纯音乐则留空字符串）",
  "englishStylePrompt": "可直接驱动 Lyria 3.5 的高水准英文制作指令（包含具体曲风年代、主奏与铺底乐器进出层次、唱腔细节、动态推进与干净混音要求）",
  "qcReview": {
    "passed": true,
    "summary": "从专业制作人视角给出1句质检结论（覆盖主题贴合、副歌Hook强度、编曲层次与可唱性）",
    "suggestions": ["1-2条具体可执行的制作人建议（中文）"]
  }
}`;

    const userPrompt = `用户的一句话灵感：${String(payload.userIdea || '')}
作品署名：${String(payload.artistName || 'By DAVYLAB')}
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
