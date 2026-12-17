import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Disc3,
  Layers,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
  Wand2,
} from 'lucide-react';
import type { UiTheme } from '../types';
import { UI_THEMES } from '../utils/storage';
import { callCreatorAi, type AiFieldAssistResult } from './aiClient';
import { buildVisualBible, MUSIC_RECIPES } from './presets';
import { createDefaultProject, loadAiSettings } from './storage';
import type {
  AlbumPalette,
  AlbumProject,
  AlbumTrackSlot,
  VirtualArtist,
  VocalType,
} from './types';

interface AlbumAtelierModalProps {
  open: boolean;
  album: AlbumProject | null;
  artists: VirtualArtist[];
  currentUiTheme: UiTheme;
  onClose: () => void;
  onSaveAlbum: (updated: AlbumProject, applyTheme?: UiTheme) => void;
  onOpenTrackInWorkbench: (album: AlbumProject, track: AlbumTrackSlot) => void;
  showToast: (msg: string) => void;
}

const DEFAULT_PALETTE: AlbumPalette = {
  primary: '#d4a359',
  secondary: '#4b735f',
  surface: '#141311',
  ink: '#f2ede4',
};

const PRESET_GENRE_CHIPS = [
  '华语都市抒情',
  '复古 R&B',
  'City-Pop 都市律动',
  '东方弦乐国风',
  '英伦吉他流行',
  '温暖独立民谣',
  '微醺爵士 Lo-Fi',
  'Arena Soul Ballad',
  'Dark Alt-R&B',
  '高转发洗脑 Funk-Pop',
  '电影感器乐序曲',
];

const CURATED_PALETTES: Array<AlbumPalette & { name: string; recommendedTheme: UiTheme }> = [
  {
    name: '午夜黑胶黄铜',
    primary: '#d4a359',
    secondary: '#7d8c78',
    surface: '#141311',
    ink: '#f2ede4',
    recommendedTheme: 'vinyl-noir',
  },
  {
    name: '代官山棉纸赤陶',
    primary: '#c8522b',
    secondary: '#4b735f',
    surface: '#f8f2e7',
    ink: '#211b15',
    recommendedTheme: 'sunlit-press',
  },
  {
    name: '模拟开盘钛灰橙',
    primary: '#e26d3a',
    secondary: '#6ea87f',
    surface: '#171b1a',
    ink: '#e8ecea',
    recommendedTheme: 'tape-studio',
  },
  {
    name: '雨过天青宣纸',
    primary: '#35645c',
    secondary: '#b57a3c',
    surface: '#edf1ee',
    ink: '#1a2422',
    recommendedTheme: 'celadon-mist',
  },
];

export const AlbumAtelierModal: React.FC<AlbumAtelierModalProps> = ({
  open,
  album,
  artists,
  currentUiTheme,
  onClose,
  onSaveAlbum,
  onOpenTrackInWorkbench,
  showToast,
}) => {
  const [draft, setDraft] = useState<AlbumProject | null>(album);
  const [assistingKey, setAssistingKey] = useState<string | null>(null);
  const [assistBox, setAssistBox] = useState<{
    fieldKey: string;
    label: string;
    suggestions?: string[];
    palettes?: Array<AlbumPalette & { name: string; recommendedTheme?: UiTheme }>;
    applyText?: (val: string) => void;
  } | null>(null);

  useEffect(() => {
    if (open && album) {
      setDraft({
        ...album,
        palette: album.palette || DEFAULT_PALETTE,
        preferredTheme: album.preferredTheme || currentUiTheme,
        moodImagery: album.moodImagery || album.visualStyleNote,
      });
      setAssistBox(null);
    }
  }, [open, album, currentUiTheme]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const genreStats = useMemo(() => {
    if (!draft) return [];
    const map = new Map<string, number>();
    for (const t of draft.tracks) {
      const label =
        t.genreLabel ||
        MUSIC_RECIPES.find((r) => r.id === t.recipeId)?.name ||
        '流行风格';
      map.set(label, (map.get(label) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [draft]);

  if (!open || !draft) return null;

  const selectedArtist = artists.find((a) => a.id === draft.artistId) || null;
  const palette = draft.palette || DEFAULT_PALETTE;

  const runFieldAssist = async (
    fieldType:
      | 'album-title'
      | 'album-theme'
      | 'album-mood'
      | 'album-palette'
      | 'track-title'
      | 'track-style',
    fieldKey: string,
    label: string,
    extraContext: Record<string, unknown>,
    applyText?: (val: string) => void
  ) => {
    setAssistingKey(fieldKey);
    const settings = loadAiSettings();
    try {
      const res = await callCreatorAi<AiFieldAssistResult>('field-assist', settings, {
        fieldType,
        albumTitle: draft.title,
        concept: draft.concept,
        moodImagery: draft.moodImagery,
        artistName: selectedArtist?.stageName || draft.artistName,
        artistLane: selectedArtist?.laneLabel || '',
        ...extraContext,
      });

      if (res.ok && res.data) {
        if (fieldType === 'album-palette' && res.data.palettes?.length) {
          setAssistBox({ fieldKey, label, palettes: res.data.palettes });
          return;
        }
        if (res.data.suggestions?.length) {
          setAssistBox({ fieldKey, label, suggestions: res.data.suggestions, applyText });
          return;
        }
      }

      // Smart zero-token fallback suggestions so button ALWAYS delivers value
      if (fieldType === 'album-palette') {
        setAssistBox({ fieldKey, label, palettes: CURATED_PALETTES });
        return;
      }

      const fallbackMap: Record<string, string[]> = {
        'album-title': [
          `《${draft.title.replace(/[《》]/g, '').slice(0, 6) || '深夜频段'} · 留白集》`,
          '《城市慢胶片 VOL.01》',
          '《凌晨两点的未接频率》',
        ],
        'album-theme': [
          '以都市人从黄昏通勤到深夜和解的情绪切面为轴，融合抒情主打、复古律动与微醺器乐的多维概念唱片。',
          '打破单一曲风边界，用 3 首高记忆度流行主打串联独立民谣与复古 R&B，兼顾榜单流传与黑胶收藏感。',
          '围绕「孤独却发光的当代情绪」构建跨风格叙事大碟，前中后段情绪渐次推进，高复听率编排。',
        ],
        'album-mood': [
          '雨后柏油路的暖琥珀街灯倒影、35mm 胶片轻微颗粒、安静克制却藏着温度的午夜城市。',
          '海岸线日落时分的橘粉晚霞与微风、复古模拟磁带色温、自由松弛的黄金时刻电影感。',
          '微雾晨光下的宣纸建筑留白、极简光影切割、静谧高级的东方当代美学意境。',
        ],
        'track-title': ['霓虹慢镜头', '未署名的雨季', '高架桥风声'],
        'track-style': [
          '都市复古 R&B × 丝滑电钢律动',
          '高转发洗脑 Funk-Pop × 强节奏副歌',
          '电影感钢琴弦乐抒情 × 贴耳叙事',
        ],
      };

      setAssistBox({
        fieldKey,
        label,
        suggestions: fallbackMap[fieldType] || ['建议方案 A', '建议方案 B', '建议方案 C'],
        applyText,
      });
    } finally {
      setAssistingKey(null);
    }
  };

  const updateTrack = (trackId: string, patch: Partial<AlbumTrackSlot>) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            tracks: prev.tracks.map((t) => (t.id === trackId ? { ...t, ...patch } : t)),
          }
        : prev
    );
  };

  const moveTrack = (index: number, delta: -1 | 1) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const target = index + delta;
      if (target < 0 || target >= prev.tracks.length) return prev;
      const copy = [...prev.tracks];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return {
        ...prev,
        tracks: copy.map((t, i) => ({ ...t, trackNumber: i + 1 })),
      };
    });
  };

  const addTrack = () => {
    setDraft((prev) => {
      if (!prev) return prev;
      const nextNum = prev.tracks.length + 1;
      const nextRecipe = MUSIC_RECIPES[nextNum % MUSIC_RECIPES.length];
      const vocalFromArtist: VocalType =
        selectedArtist?.gender === 'male'
          ? 'male'
          : selectedArtist?.gender === 'female'
            ? 'female'
            : nextRecipe.defaultVocal;
      const added: AlbumTrackSlot = {
        id: `trk_${Date.now()}_${nextNum}`,
        trackNumber: nextNum,
        title: `新曲目 ${String(nextNum).padStart(2, '0')}`,
        role: nextNum <= 3 ? 'lead-single' : 'deep-cut',
        genreLabel: nextRecipe.name,
        mood: nextRecipe.mood,
        bpm: nextRecipe.bpm,
        recipeId: nextRecipe.id,
        vocalType: vocalFromArtist,
        artistId: prev.artistId,
        briefIdea: `围绕《${prev.title}》主题，以「${nextRecipe.name}」曲风呈现差异化听感`,
        hookConcept: '前 8 秒强辨识度动机 + 记忆点副歌',
        status: 'planning',
      };
      return {
        ...prev,
        budgetCredits: (prev.tracks.length + 1) * 75,
        tracks: [...prev.tracks, added],
      };
    });
  };

  const removeTrack = (trackId: string) => {
    setDraft((prev) => {
      if (!prev || prev.tracks.length <= 1) return prev;
      const filtered = prev.tracks
        .filter((t) => t.id !== trackId)
        .map((t, i) => ({ ...t, trackNumber: i + 1 }));
      return { ...prev, tracks: filtered, budgetCredits: filtered.length * 75 };
    });
  };

  const handleConfirmSave = (alsoSyncTheme = false) => {
    const dummy = createDefaultProject();
    dummy.title = draft.title;
    dummy.coreImagery = draft.moodImagery || draft.visualStyleNote || draft.concept;
    const syncedVisualBible = buildVisualBible(dummy, selectedArtist);

    const finalAlbum: AlbumProject = {
      ...draft,
      artistName: selectedArtist?.stageName || draft.artistName,
      visualStyleNote: draft.moodImagery || draft.visualStyleNote,
      visualBible: {
        ...syncedVisualBible,
        colorAnchor: `Primary ${palette.primary}, Secondary ${palette.secondary}, Surface ${palette.surface}`,
      },
      tracks: draft.tracks.map((t) => ({
        ...t,
        artistId: t.artistId || draft.artistId,
      })),
      updatedAt: Date.now(),
    };

    onSaveAlbum(finalAlbum, alsoSyncTheme ? draft.preferredTheme : undefined);
    showToast(`专辑《${finalAlbum.title}》全要素企划已保存`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5">
      <div className="w-full max-w-6xl max-h-[92vh] rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-canvas)] shadow-2xl flex flex-col overflow-hidden">
        {/* Sticky Top Bar with explicit Back Button */}
        <div
          className="px-4 sm:px-6 h-14 border-b border-[var(--line-subtle)] flex items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--bg-header)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-panel)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-border)]"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>返回主界面</span>
            </button>
            <div className="min-w-0 hidden sm:block">
              <div className="font-tech text-[9px] uppercase tracking-[0.18em] text-[var(--accent)]">
                ALBUM ATELIER · AI CO-CREATION & FULL CUSTOMIZATION
              </div>
              <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                精编专辑全要素：{draft.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleConfirmSave(true)}
              className="tactile-key hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>保存并切换绑定 UI 风格</span>
            </button>
            <button
              type="button"
              onClick={() => handleConfirmSave(false)}
              className="tactile-key inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              <span>保存专辑企划</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-6">
          {/* AI Field Assist Suggestion Drawer */}
          {assistBox && (
            <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI 协助候选 · {assistBox.label}（点击直接采用）
                </span>
                <button
                  type="button"
                  onClick={() => setAssistBox(null)}
                  className="text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  关闭
                </button>
              </div>
              {assistBox.suggestions && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {assistBox.suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        assistBox.applyText?.(s);
                        setAssistBox(null);
                      }}
                      className="p-2.5 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-panel)] hover:border-[var(--accent)] text-left text-xs text-[var(--ink-primary)] leading-relaxed transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {assistBox.palettes && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {assistBox.palettes.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                palette: {
                                  primary: p.primary,
                                  secondary: p.secondary,
                                  surface: p.surface,
                                  ink: p.ink,
                                },
                                preferredTheme: p.recommendedTheme || prev.preferredTheme,
                              }
                            : prev
                        );
                        setAssistBox(null);
                      }}
                      className="p-2.5 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-panel)] hover:border-[var(--accent)] text-left space-y-2"
                    >
                      <div className="text-xs font-semibold text-[var(--ink-primary)]">{p.name}</div>
                      <div className="flex items-center gap-1.5">
                        {[p.surface, p.primary, p.secondary, p.ink].map((c, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-md border border-white/20"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Section 1: Core Metadata + Visual Palette + UI Style */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 7 cols: Name, Artist Lock, Theme, Imagery */}
            <section className="lg:col-span-7 hi-fi-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-subtle)]">
                <span className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[var(--accent)]" />
                  专辑概念、主唱锁定与意境（支持自定义 + AI 协助）
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--ink-secondary)]">专辑名称</span>
                    <button
                      type="button"
                      disabled={assistingKey === 'album-title'}
                      onClick={() =>
                        void runFieldAssist('album-title', 'album-title', '专辑名称', {}, (val) =>
                          setDraft((p) => (p ? { ...p, title: val } : p))
                        )
                      }
                      className="text-[var(--accent)] inline-flex items-center gap-0.5 hover:underline"
                    >
                      <Wand2 className="w-3 h-3" />
                      {assistingKey === 'album-title' ? '生成中' : 'AI 起名'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)] block">
                    绑定固定签约主唱（全专数字人角色 + 声纹锁定）
                  </span>
                  <select
                    value={draft.artistId || ''}
                    onChange={(e) => {
                      const nextId = e.target.value || undefined;
                      const found = artists.find((a) => a.id === nextId);
                      setDraft({
                        ...draft,
                        artistId: nextId,
                        artistName: found?.stageName || draft.artistName,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  >
                    <option value="">不限定（自由署名）</option>
                    {artists.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.stageName} ({a.consistencyCode} · {a.laneLabel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-secondary)]">专辑核心主题</span>
                  <button
                    type="button"
                    disabled={assistingKey === 'album-theme'}
                    onClick={() =>
                      void runFieldAssist('album-theme', 'album-theme', '专辑核心主题', {}, (val) =>
                        setDraft((p) => (p ? { ...p, concept: val } : p))
                      )
                    }
                    className="text-[var(--accent)] inline-flex items-center gap-0.5 hover:underline"
                  >
                    <Wand2 className="w-3 h-3" />
                    AI 协助润色
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={draft.concept}
                  onChange={(e) => setDraft({ ...draft, concept: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-secondary)]">专辑意境与视觉氛围（同步封面与 MV）</span>
                  <button
                    type="button"
                    disabled={assistingKey === 'album-mood'}
                    onClick={() =>
                      void runFieldAssist('album-mood', 'album-mood', '专辑意境画面', {}, (val) =>
                        setDraft((p) =>
                          p ? { ...p, moodImagery: val, visualStyleNote: val } : p
                        )
                      )
                    }
                    className="text-[var(--accent)] inline-flex items-center gap-0.5 hover:underline"
                  >
                    <Wand2 className="w-3 h-3" />
                    AI 构思意境
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={draft.moodImagery || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, moodImagery: e.target.value, visualStyleNote: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                />
              </div>

              {selectedArtist && (
                <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3 flex items-center gap-3">
                  <img
                    src={selectedArtist.avatarDataUrl}
                    alt={selectedArtist.stageName}
                    className="w-10 h-10 rounded-lg object-cover border border-[var(--accent-border)]"
                  />
                  <div className="min-w-0 text-[11px]">
                    <div className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[var(--meter-ok)]" />
                      <span>已锁定固定数字人主唱：{selectedArtist.stageName}</span>
                    </div>
                    <div className="text-[var(--ink-muted)] truncate">
                      全专 {draft.tracks.length} 首曲目自动共享固定声纹 DNA 与 Ingredient #1 形象锁
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Right 5 cols: Custom Palette & Bound UI Atmosphere Theme */}
            <section className="lg:col-span-5 hi-fi-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-subtle)]">
                <span className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[var(--accent)]" />
                  专辑专属配色 & 绑定 UI 视觉风格
                </span>
                <button
                  type="button"
                  disabled={assistingKey === 'album-palette'}
                  onClick={() =>
                    void runFieldAssist('album-palette', 'album-palette', '专辑配色方案', {})
                  }
                  className="text-[11px] text-[var(--accent)] inline-flex items-center gap-1 hover:underline"
                >
                  <Wand2 className="w-3 h-3" />
                  AI 推荐配色
                </button>
              </div>

              {/* Live Mini Album Sleeve Preview */}
              <div
                className="rounded-xl p-4 border flex items-center justify-between gap-3"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.primary,
                  color: palette.ink,
                }}
              >
                <div className="min-w-0">
                  <div className="font-tech text-[9px] tracking-[0.2em] uppercase" style={{ color: palette.primary }}>
                    {draft.subtitle || 'DAVYLAB PRESS'}
                  </div>
                  <div className="font-editorial text-lg font-semibold truncate mt-0.5">
                    {draft.title}
                  </div>
                  <div className="text-[10px] opacity-75 truncate mt-0.5">
                    {selectedArtist?.stageName || draft.artistName} · Produced by DAVYLAB
                  </div>
                </div>
                <div
                  className="w-12 h-12 rounded-full border-2 flex items-center justify-center shrink-0"
                  style={{ borderColor: palette.primary, backgroundColor: palette.secondary }}
                >
                  <Disc3 className="w-5 h-5" style={{ color: palette.ink }} />
                </div>
              </div>

              {/* 4 Custom Color Pickers */}
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { key: 'primary', label: '主点缀' },
                    { key: 'secondary', label: '辅助色' },
                    { key: 'surface', label: '封面底' },
                    { key: 'ink', label: '主文字' },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="p-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <input
                      type="color"
                      value={palette[item.key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          palette: { ...palette, [item.key]: e.target.value },
                        })
                      }
                      className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[10px] text-[var(--ink-secondary)]">{item.label}</span>
                  </label>
                ))}
              </div>

              {/* Bound UI Theme Selector */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-[var(--ink-secondary)]">绑定平台 UI 氛围风格</span>
                <div className="grid grid-cols-2 gap-2">
                  {UI_THEMES.map((t) => {
                    const active = draft.preferredTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, preferredTheme: t.id })}
                        className={`p-2 rounded-xl border text-left transition flex items-center gap-2 ${
                          active
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                            : 'border-[var(--line-subtle)] bg-[var(--bg-inset)]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                          style={{ backgroundColor: t.swatches[2] }}
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-[var(--ink-primary)] truncate">
                            {t.label}
                          </div>
                          <div className="font-tech text-[8px] text-[var(--ink-muted)] truncate">
                            {t.isDark ? 'DARK' : 'LIGHT'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Section 2: Multi-Genre Tracklist Editor */}
          <section className="hi-fi-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line-subtle)]">
              <div>
                <div className="text-sm font-semibold text-[var(--ink-primary)]">
                  跨曲风曲目表编排（{draft.tracks.length} 首 · 每首支持独立曲风与 AI 单独定制）
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {genreStats.map(([g, count]) => (
                    <span
                      key={g}
                      className="font-tech text-[10px] px-2 py-0.5 rounded bg-[var(--bg-inset)] border border-[var(--line-subtle)] text-[var(--ink-secondary)]"
                    >
                      {g} ×{count}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={addTrack}
                className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>新增不同曲风曲目</span>
              </button>
            </div>

            <div className="space-y-3">
              {draft.tracks.map((track, idx) => (
                <div
                  key={track.id}
                  className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2 justify-between">
                    <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                      <span className="font-tech text-xs font-bold text-[var(--accent)] w-6">
                        {String(track.trackNumber).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={track.title}
                        onChange={(e) => updateTrack(track.id, { title: e.target.value })}
                        placeholder="歌曲名称"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-xs font-semibold text-[var(--ink-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void runFieldAssist(
                            'track-title',
                            `trk-title-${track.id}`,
                            `Track ${track.trackNumber} 歌名`,
                            { trackGenre: track.genreLabel, trackIdea: track.briefIdea },
                            (val) => updateTrack(track.id, { title: val })
                          )
                        }
                        className="px-2 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[10px] text-[var(--accent)] hover:border-[var(--accent-border)] shrink-0"
                        title="AI 起歌名"
                      >
                        AI 起名
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveTrack(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded border border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveTrack(idx, 1)}
                        disabled={idx === draft.tracks.length - 1}
                        className="p-1 rounded border border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleConfirmSave(false);
                          onOpenTrackInWorkbench(draft, track);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[10px] font-semibold"
                      >
                        去制作
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTrack(track.id)}
                        className="p-1 text-[var(--ink-muted)] hover:text-[var(--heart)]"
                        title="删除曲目"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Independent Genre + Recipe + Role + BPM + Vocal */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                    <div className="lg:col-span-2 flex items-center gap-1.5">
                      <input
                        type="text"
                        list="sonic-genre-presets"
                        value={
                          track.genreLabel ||
                          MUSIC_RECIPES.find((r) => r.id === track.recipeId)?.name ||
                          ''
                        }
                        onChange={(e) => updateTrack(track.id, { genreLabel: e.target.value })}
                        placeholder="独立曲风（支持任意跨风格混搭）"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void runFieldAssist(
                            'track-style',
                            `trk-style-${track.id}`,
                            `Track ${track.trackNumber} 跨曲风建议`,
                            { trackTitle: track.title, role: track.role },
                            (val) => updateTrack(track.id, { genreLabel: val })
                          )
                        }
                        className="px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[10px] text-[var(--accent)] shrink-0"
                      >
                        AI 曲风
                      </button>
                    </div>

                    <select
                      value={track.role}
                      onChange={(e) =>
                        updateTrack(track.id, { role: e.target.value as AlbumTrackSlot['role'] })
                      }
                      className="px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-primary)]"
                    >
                      <option value="opener">序曲定调</option>
                      <option value="lead-single">主打冲榜</option>
                      <option value="deep-cut">叙事深化</option>
                      <option value="interlude">器乐间奏</option>
                      <option value="closer">治愈收官</option>
                    </select>

                    <select
                      value={track.recipeId}
                      onChange={(e) => updateTrack(track.id, { recipeId: e.target.value })}
                      className="px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-primary)]"
                    >
                      {MUSIC_RECIPES.map((r) => (
                        <option key={r.id} value={r.id}>
                          基底：{r.name}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={55}
                        max={165}
                        value={track.bpm}
                        onChange={(e) =>
                          updateTrack(track.id, { bpm: Number(e.target.value) || 90 })
                        }
                        className="w-16 px-2 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] font-tech text-[11px] text-[var(--ink-primary)]"
                      />
                      <span className="font-tech text-[10px] text-[var(--ink-muted)]">BPM</span>
                      <select
                        value={track.vocalType}
                        onChange={(e) =>
                          updateTrack(track.id, { vocalType: e.target.value as VocalType })
                        }
                        className="flex-1 px-1.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-primary)]"
                      >
                        <option value="female">女声</option>
                        <option value="male">男声</option>
                        <option value="duet">对唱</option>
                        <option value="instrumental">纯音乐</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={track.briefIdea}
                      onChange={(e) => updateTrack(track.id, { briefIdea: e.target.value })}
                      placeholder="本曲画面意境与核心创意..."
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-secondary)]"
                    />
                    <input
                      type="text"
                      value={track.hookConcept}
                      onChange={(e) => updateTrack(track.id, { hookConcept: e.target.value })}
                      placeholder="副歌抓耳 Hook / 流行传播点..."
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-secondary)]"
                    />
                  </div>
                </div>
              ))}
            </div>

            <datalist id="sonic-genre-presets">
              {PRESET_GENRE_CHIPS.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </section>
        </div>
      </div>
    </div>
  );
};
