import type { DraftItem, SocialPost, UiTheme, UserProfile } from '../types';
import { buildAvatarDataUrl, INITIAL_SOCIAL_POSTS } from '../data/curated';

const KEYS = {
  posts: 'sparkme_posts_v3',
  drafts: 'sparkme_drafts_v3',
  profile: 'sparkme_profile_v3',
  theme: 'sparkme_theme_v1',
};

export interface UiThemeMeta {
  id: UiTheme;
  label: string;
  shortLabel: string;
  editionTag: string;
  description: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const UI_THEMES: UiThemeMeta[] = [
  {
    id: 'vinyl-noir',
    label: '黑胶暗房',
    shortLabel: '黑胶',
    editionTag: 'ANALOG DARKROOM PRESS',
    description: '炭黑胶片底与拉丝黄铜琥珀金，午夜录音棚质感',
    isDark: true,
    swatches: ['#0c0b0a', '#181613', '#d4a359'],
  },
  {
    id: 'sunlit-press',
    label: '日光厂牌',
    shortLabel: '日光',
    editionTag: 'SUNLIT INDEPENDENT PRESS',
    description: '手工棉纸暖白配赤陶朱砂，独立唱片杂志纸本感',
    isDark: false,
    swatches: ['#f7f1e5', '#fffdf8', '#c8522b'],
  },
  {
    id: 'tape-studio',
    label: '开盘磁带机',
    shortLabel: '磁带',
    editionTag: 'REEL-TO-REEL CONSOLE',
    description: '钛灰工业机箱配 VU 表赤橙与翠绿信号灯，模拟硬件控',
    isDark: true,
    swatches: ['#131615', '#1c211f', '#e26d3a'],
  },
  {
    id: 'celadon-mist',
    label: '青瓷留白',
    shortLabel: '青瓷',
    editionTag: 'CELADON STUDIO EDITION',
    description: '温润天青宣纸与霁青黛墨，东方建筑克制呼吸感',
    isDark: false,
    swatches: ['#edf1ee', '#f9fbf9', '#35645c'],
  },
];

export function getThemeMeta(theme: UiTheme): UiThemeMeta {
  return UI_THEMES.find((item) => item.id === theme) || UI_THEMES[0];
}

export function loadTheme(): UiTheme {
  try {
    const raw = localStorage.getItem(KEYS.theme);
    if (raw === 'vinyl-noir' || raw === 'sunlit-press' || raw === 'tape-studio' || raw === 'celadon-mist') {
      return raw;
    }
    if (raw === 'light') return 'sunlit-press';
    if (raw === 'dark') return 'vinyl-noir';
    return 'vinyl-noir';
  } catch {
    return 'vinyl-noir';
  }
}

export function saveTheme(theme: UiTheme): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export const DEFAULT_PROFILE: UserProfile = {
  name: '黑胶漫游者',
  handle: '@sonic.archive',
  avatar: buildAvatarDataUrl('音', '#24201c', '#d4a359'),
  bio: '用一张唱片海报，留住今晚单曲循环的时刻。',
};

export function loadPosts(): SocialPost[] {
  try {
    const raw = localStorage.getItem(KEYS.posts);
    if (!raw) return INITIAL_SOCIAL_POSTS;
    const parsed = JSON.parse(raw) as SocialPost[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SOCIAL_POSTS;
  } catch {
    return INITIAL_SOCIAL_POSTS;
  }
}

export function savePosts(posts: SocialPost[]): void {
  try {
    // Cap stored posts to prevent localStorage quota overflow
    localStorage.setItem(KEYS.posts, JSON.stringify(posts.slice(0, 40)));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadDrafts(): DraftItem[] {
  try {
    const raw = localStorage.getItem(KEYS.drafts);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DraftItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDrafts(drafts: DraftItem[]): void {
  try {
    localStorage.setItem(KEYS.drafts, JSON.stringify(drafts.slice(0, 16)));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(KEYS.profile, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}
