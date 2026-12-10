import type { CreatorAiSettings, PosterPlatformId, TempoLevel, VocalType } from './types';

export interface AiPlanResult {
  title?: string;
  recipeId?: string;
  vocalType?: VocalType;
  tempoLevel?: TempoLevel;
  moodText?: string;
  coreImagery?: string;
  spiritNote?: string;
  lyrics?: string;
  englishStylePrompt?: string;
  qcReview?: {
    passed?: boolean;
    summary?: string;
    suggestions?: string[];
  };
}

export interface AiReviseResult {
  diagnosisZh?: string;
  revisionCommand?: string;
}

export interface AiPosterResult {
  posters?: Array<{
    platform: PosterPlatformId;
    promptForAi: string;
  }>;
}

export function getAiEngineLabel(settings: CreatorAiSettings): string {
  if (settings.provider === 'local') return '本地引擎（0 Token）';
  if (settings.provider === 'deepseek') {
    return settings.deepseekApiKey.trim() ? `DeepSeek AI（${settings.deepseekModel}）` : 'DeepSeek（未填 Key）';
  }
  return settings.geminiApiKey.trim() ? `Gemini AI（${settings.geminiModel}）` : 'Gemini（未填 Key）';
}

export async function callCreatorAi<T>(
  action: 'plan' | 'revise' | 'poster',
  settings: CreatorAiSettings,
  payload: Record<string, unknown>
): Promise<{ ok: true; engineLabel: string; data: T } | { ok: false; error: string }> {
  if (settings.provider === 'local') {
    return { ok: false, error: '当前已选择本地引擎' };
  }

  const provider = settings.provider;
  const apiKey = provider === 'deepseek' ? settings.deepseekApiKey.trim() : settings.geminiApiKey.trim();
  const model = provider === 'deepseek' ? settings.deepseekModel : settings.geminiModel;

  if (!apiKey && provider === 'deepseek') {
    return { ok: false, error: '未填写 DeepSeek API Key，请先在右上角「AI 引擎设置」中保存' };
  }

  try {
    const res = await fetch('/api/creator/ai-refine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, provider, apiKey, model, payload }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      error?: string;
      provider?: string;
      model?: string;
      data?: T;
    };
    if (!res.ok || !json.ok || !json.data) {
      return { ok: false, error: json.error || `AI 请求失败 (${res.status})` };
    }
    const label =
      json.provider === 'deepseek'
        ? `DeepSeek AI 精修（${json.model || model}）`
        : `Gemini AI 精修（${json.model || model}）`;
    return { ok: true, engineLabel: label, data: json.data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : '网络请求异常' };
  }
}
