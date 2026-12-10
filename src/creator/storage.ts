import type { CreatorAiSettings, CreatorProject, FlowCreditLedger, SavedMusicWork } from './types';
import { MUSIC_RECIPES, buildMtvShots } from './presets';

const CREDITS_KEY = 'sonic_flow_credits_v2';
const PROJECT_KEY = 'sonic_creator_project_v2';
const WORKS_KEY = 'sonic_creator_works_v1';
const TRASH_KEY = 'sonic_creator_trash_v1';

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
  const fallback: FlowCreditLedger = {
    monthlyLimit: 10000,
    usedCredits: 0,
    billingCycleMonth: currentMonth,
    songsGenerated: 0,
  };
  try {
    const raw = localStorage.getItem(CREDITS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as FlowCreditLedger;
    if (parsed.billingCycleMonth !== currentMonth) return fallback;
    return {
      monthlyLimit: parsed.monthlyLimit || 10000,
      usedCredits: Math.max(0, parsed.usedCredits || 0),
      billingCycleMonth: currentMonth,
      songsGenerated: Math.max(0, parsed.songsGenerated || 0),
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
  return {
    id: `proj_${Date.now()}`,
    userIdea: recipe.sampleIdea,
    briefConfirmed: false,
    title,
    artistName: 'Davy',
    recipeId: recipe.id,
    vocalType: recipe.defaultVocal,
    tempoLevel: recipe.tempoLevel,
    moodText: recipe.mood,
    coreImagery: '下雨傍晚独自撑伞回家，便利店暖光与湿润街灯',
    spiritNote: '带着一点潮湿的遗憾，但依然学会一个人勇敢往前走的温柔',
    lyrics: recipe.sampleLyrics,
    releaseChannel: 'audio-only',
    mtvMode: 'loop-ambient',
    highlightStartSec: 45,
    highlightDurationSec: 40,
    shots: buildMtvShots(recipe, 'loop-ambient', '下雨傍晚独自撑伞回家', title),
    activePosterPlatform: 'wechat-greenbook',
    activeVideoPlatform: 'douyin',
    updatedAt: Date.now(),
  };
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
