import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  PlayCircle,
  ShieldCheck,
  Smile,
  Sparkles,
  Upload,
  Users,
  Wand2,
  XCircle,
} from 'lucide-react';
import {
  ALLURE_LEVELS_3,
  buildDirectorMvShots,
  buildDirectorVisualBible,
  CAST_MODES_5,
  CHARACTER_ARCHETYPES_8,
  DEFAULT_MV_DIRECTOR_CONFIG,
  MICRO_EXPRESSIONS_6,
  MV_SCENES_12,
  MV_VIDEO_STYLES_12,
  REGION_STYLES_5,
  runOutputQualityGate,
} from './mvDirector';
import {
  buildAllInOneFlowVideoPackage,
  estimateProjectVideoCredits,
  estimateVeoShotCredits,
  formatArtistProducerCredit,
  formatMmSs,
} from './presets';
import type {
  CreatorProject,
  FlowCreditLedger,
  MtvShotItem,
  MvDirectorConfig,
  MvTierMode,
  VeoQualityMode,
  VirtualArtist,
} from './types';

interface StageVisualMvViewProps {
  project: CreatorProject;
  boundArtist: VirtualArtist | null;
  ledger: FlowCreditLedger;
  hasFinalAudio: boolean;
  onUpdateProject: (patch: Partial<CreatorProject>) => void;
  onOpenQuickPromoInStudio: (mode: 'promo' | 'lyric-mv') => void;
  onLogVideoCredits: (credits: number, label: string, quality: VeoQualityMode) => void;
  onCopyText: (text: string, msg?: string) => void;
  onExportStudioRenderJson: () => void;
  onNextStage: () => void;
}

const TIER_OPTIONS: {
  id: MvTierMode;
  label: string;
  tag: string;
  desc: string;
}[] = [
  {
    id: 'loop-ambient',
    label: '循环氛围 Visualizer',
    tag: '1 镜 · 极省分',
    desc: '8 秒无缝循环电影氛围镜头 + 本地实时动态歌词',
  },
  {
    id: 'promo-teaser',
    label: '电影级宣传片 Teaser',
    tag: '3 镜 · 15s 黄金副歌',
    desc: '前 3 秒微表情钩子 + 副歌爆发 + 落版标题',
  },
  {
    id: 'highlight-mv',
    label: '高光剧情 MV',
    tag: '5 镜 · 核心结构',
    desc: 'Intro/Verse/Pre-Chorus/Chorus/Bridge 完整节奏',
  },
  {
    id: 'full-narrative',
    label: '完整电影感 MV',
    tag: '6 镜 · 全篇幅叙事',
    desc: '完整 6 段电影叙事 + Scene Builder 连续衔接',
  },
];

export const StageVisualMvView: React.FC<StageVisualMvViewProps> = ({
  project,
  boundArtist,
  ledger,
  hasFinalAudio,
  onUpdateProject,
  onOpenQuickPromoInStudio,
  onLogVideoCredits,
  onCopyText,
  onExportStudioRenderJson,
  onNextStage,
}) => {
  const [directorTab, setDirectorTab] = useState<'scene' | 'style' | 'cast' | 'expression'>('scene');
  const tier: MvTierMode = project.mvTier || 'promo-teaser';
  const quality: VeoQualityMode = project.veoQuality || '720p-master';
  const directorCfg: MvDirectorConfig = project.mvDirector || DEFAULT_MV_DIRECTOR_CONFIG;

  const bible = useMemo(
    () => project.visualBible || buildDirectorVisualBible(project, boundArtist),
    [project, boundArtist]
  );

  const qcReport = useMemo(
    () =>
      runOutputQualityGate({
        project,
        artist: boundArtist,
        ledger,
        hasFinalAudio,
        quality,
      }),
    [project, boundArtist, ledger, hasFinalAudio, quality]
  );

  const totalDurationSec = useMemo(
    () => project.shots.reduce((acc, s) => acc + s.durationSec, 0),
    [project.shots]
  );
  const estCredits = useMemo(
    () => estimateProjectVideoCredits(project.shots, quality),
    [project.shots, quality]
  );

  const fullFlowVideoPackage = useMemo(
    () => buildAllInOneFlowVideoPackage(project, tier, quality),
    [project, tier, quality]
  );

  const applyDirectorCompile = (
    nextCfg: MvDirectorConfig,
    nextTier: MvTierMode = tier
  ) => {
    const draftProj: CreatorProject = { ...project, mvDirector: nextCfg, mvTier: nextTier };
    const compiledBible = buildDirectorVisualBible(draftProj, boundArtist);
    const compiledShots = buildDirectorMvShots(draftProj, nextTier, boundArtist);
    onUpdateProject({
      mvDirector: nextCfg,
      mvTier: nextTier,
      mtvMode: nextTier === 'loop-ambient' ? 'loop-ambient' : 'multi-scene',
      releaseChannel: 'mtv',
      visualBible: compiledBible,
      shots: compiledShots,
    });
  };

  const updateDirectorField = (patch: Partial<MvDirectorConfig>) => {
    const nextCfg = { ...directorCfg, ...patch };
    onUpdateProject({ mvDirector: nextCfg });
  };

  const handleAutoFixQc = () => {
    const fixedCfg: MvDirectorConfig = {
      ...directorCfg,
      antiAiRealismLock: true,
      defaultMicroExpressionId:
        directorCfg.defaultMicroExpressionId || MICRO_EXPRESSIONS_6[0].id,
    };
    applyDirectorCompile(fixedCfg, tier);
  };

  const handleUpdateShot = (shotId: string, patch: Partial<MtvShotItem>) => {
    onUpdateProject({
      shots: project.shots.map((s) => (s.id === shotId ? { ...s, ...patch } : s)),
    });
  };

  const handleSwitchShotExpression = (shot: MtvShotItem, exprId: string) => {
    const expr = MICRO_EXPRESSIONS_6.find((e) => e.id === exprId);
    if (!expr) return;
    const cleaned = shot.prompt.replace(/Expression arc:[^.]*\./i, '').trim();
    const nextPrompt = `${cleaned} Expression arc: ${expr.promptEn}.`;
    handleUpdateShot(shot.id, { microExpressionId: exprId, prompt: nextPrompt });
  };

  const handleUploadShotClip = (shotId: string, file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    handleUpdateShot(shotId, { clipFileName: file.name, clipObjectUrl: url });
  };

  const startStr = formatMmSs(project.highlightStartSec);
  const endStr = formatMmSs(project.highlightStartSec + project.highlightDurationSec);
  const activeScene = MV_SCENES_12.find((s) => s.id === directorCfg.sceneId) || MV_SCENES_12[0];
  const activeStyle =
    MV_VIDEO_STYLES_12.find((s) => s.id === directorCfg.videoStyleId) || MV_VIDEO_STYLES_12[0];

  return (
    <div className="space-y-5">
      {/* Top Header + Quick Studio Promo/MV Actions */}
      <section className="hi-fi-stage rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--line-subtle)]">
          <div>
            <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
              STAGE 04 · DIRECTOR MV & PROMO STUDIO · 12×12 VISUAL MATRIX
            </div>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] mt-0.5">
              导演级宣传片与 MV 分镜工作室
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickPromoInStudio('promo')}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>0 积分出宣传片</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickPromoInStudio('lyric-mv')}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-xs font-medium text-[var(--ink-primary)]"
            >
              <Clapperboard className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>0 积分歌词 MV</span>
            </button>
            <a
              href="https://labs.google/fx/tools/flow"
              target="_blank"
              rel="noreferrer"
              className="tactile-key inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-secondary)] hover:text-[var(--accent)]"
            >
              <span>打开 Google Flow</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Director Configuration Matrix */}
        <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--bg-panel)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'scene' as const, label: `12 场景 (${activeScene.num} ${activeScene.name.slice(0, 6)})` },
                { id: 'style' as const, label: `12 风格 (${activeStyle.num} ${activeStyle.name.slice(0, 6)})` },
                { id: 'cast' as const, label: '主角定妆 / 多角色 / 多元形象' },
                { id: 'expression' as const, label: '微表情与去 AI 化防呆板' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDirectorTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                    directorTab === t.id
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => applyDirectorCompile(directorCfg, tier)}
              className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>一键生成导演分镜 & 母版</span>
            </button>
          </div>

          {/* Tab 1: 12 Scenes */}
          {directorTab === 'scene' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {MV_SCENES_12.map((sc) => {
                const active = directorCfg.sceneId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => updateDirectorField({ sceneId: sc.id })}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-tech text-[10px] text-[var(--accent)] font-bold">
                        {sc.num}
                      </span>
                      <span className="font-tech text-[9px] text-[var(--ink-muted)]">{sc.tag}</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)] mt-1 leading-snug">
                      {sc.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Tab 2: 12 Video Aesthetic Styles */}
          {directorTab === 'style' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {MV_VIDEO_STYLES_12.map((st) => {
                const active = directorCfg.videoStyleId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateDirectorField({ videoStyleId: st.id })}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-tech text-[10px] text-[var(--accent)] font-bold">
                        {st.num}
                      </span>
                      <span className="font-tech text-[9px] text-[var(--ink-muted)]">{st.tag}</span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)] mt-1 leading-snug">
                      {st.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Tab 3: Lead Styling + Multi-Cast + Diverse Character Archetypes */}
          {directorTab === 'cast' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Multi-Cast Relations */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
                    多角色参与模式（单主唱 / 双人对手戏 / 乐队 / 伴舞群像）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {CAST_MODES_5.map((cm) => (
                      <button
                        key={cm.id}
                        type="button"
                        onClick={() => updateDirectorField({ castMode: cm.id })}
                        className={`p-2 rounded-lg border text-left transition ${
                          directorCfg.castMode === cm.id
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                            : 'border-[var(--line-subtle)] bg-[var(--bg-inset)]'
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-[var(--ink-primary)]">
                          {cm.name}
                        </div>
                        <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">{cm.desc}</div>
                      </button>
                    ))}
                  </div>
                  {directorCfg.castMode !== 'solo' && (
                    <input
                      type="text"
                      value={directorCfg.coStarNote}
                      onChange={(e) => updateDirectorField({ coStarNote: e.target.value })}
                      placeholder="补充配角/搭档/舞团特征（如：穿黑色机车夹克的欧洲高挑男配角、四位潮流伴舞）..."
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                    />
                  )}
                </div>

                {/* Region + Allure Level + Lead Makeup */}
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[var(--ink-primary)]">
                      地域血统与次元画风（亚洲 / 欧洲 / 美洲 / 动漫 / 现代动漫）
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {REGION_STYLES_5.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => updateDirectorField({ regionStyleId: r.id })}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] ${
                            directorCfg.regionStyleId === r.id
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                              : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {r.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[var(--ink-primary)]">
                      吸睛张力尺度（合规时尚电影语法，防止 Flow 拦截）
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {ALLURE_LEVELS_3.map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => updateDirectorField({ allureLevel: lvl.id })}
                          className={`p-2 rounded-lg border text-left ${
                            directorCfg.allureLevel === lvl.id
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                              : 'border-[var(--line-subtle)] bg-[var(--bg-inset)]'
                          }`}
                        >
                          <div className="text-[11px] font-semibold text-[var(--ink-primary)]">
                            {lvl.name.split('（')[0]}
                          </div>
                          <div className="text-[9px] text-[var(--ink-muted)] mt-0.5 line-clamp-2">
                            {lvl.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      本片主角定妆造型（锁固定脸部 + 定制本支 MV 妆容/服化道）
                    </span>
                    <input
                      type="text"
                      value={directorCfg.leadMakeupWardrobe}
                      onChange={(e) => updateDirectorField({ leadMakeupWardrobe: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                    />
                  </label>
                </div>
              </div>

              {/* 8 Diverse Character Archetypes */}
              <div className="space-y-1.5 pt-2 border-t border-[var(--line-subtle)]">
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  核心外形与气质原型（帅哥 / 美女 / 健壮 / 儒雅 / 青春 / 性感火辣 / 动漫）
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CHARACTER_ARCHETYPES_8.map((ar) => (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() => updateDirectorField({ archetypeId: ar.id })}
                      className={`p-2 rounded-lg border text-left transition ${
                        directorCfg.archetypeId === ar.id
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-[var(--ink-primary)] font-semibold">{ar.name}</span>
                        <span className="font-tech text-[9px] text-[var(--ink-muted)]">
                          {ar.genderHint}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Micro-Expressions & Anti-AI Realism Lock */}
          {directorTab === 'expression' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]">
                <div className="flex items-center gap-2 text-xs text-[var(--ink-primary)]">
                  <Smile className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span>
                    <strong>全局物理防僵硬去 AI 锚点：</strong>
                    自动注入自然不规则眨眼、皮肤毛孔光影变化、肩颈呼吸起伏与自然演唱口型，消除蜡像感
                  </span>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)] cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={directorCfg.antiAiRealismLock}
                    onChange={(e) => updateDirectorField({ antiAiRealismLock: e.target.checked })}
                    className="accent-[var(--accent)] w-4 h-4"
                  />
                  <span>{directorCfg.antiAiRealismLock ? '已锁定开启' : '未开启'}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {MICRO_EXPRESSIONS_6.map((ex) => {
                  const active = directorCfg.defaultMicroExpressionId === ex.id;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => updateDirectorField({ defaultMicroExpressionId: ex.id })}
                      className={`p-3 rounded-xl border text-left transition space-y-1 ${
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                          : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--ink-primary)]">
                          {ex.name}
                        </span>
                        <span className="font-tech text-[9px] text-[var(--accent)]">
                          {ex.fitSection}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-secondary)] leading-snug">
                        {ex.descZh}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Tier Selector + Billing Calculator */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {TIER_OPTIONS.map((opt) => {
            const active = tier === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => applyDirectorCompile(directorCfg, opt.id)}
                className={`p-3 rounded-xl border text-left transition ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                    : 'border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--line-strong)]'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--ink-primary)]">{opt.label}</div>
                <div className="font-tech text-[10px] text-[var(--accent)] mt-0.5">{opt.tag}</div>
                <p className="text-[11px] text-[var(--ink-secondary)] mt-1 leading-snug">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Highlight Slice & Veo Per-Second Calculator Bar */}
        <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)] p-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[var(--ink-secondary)]">黄金副歌切片：</span>
              <input
                type="number"
                min={0}
                max={240}
                value={project.highlightStartSec}
                onChange={(e) =>
                  onUpdateProject({ highlightStartSec: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-16 px-2 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] font-tech text-xs text-[var(--ink-primary)]"
              />
              <span className="text-[var(--ink-muted)]">秒起</span>
              <select
                value={project.highlightDurationSec}
                onChange={(e) => onUpdateProject({ highlightDurationSec: Number(e.target.value) })}
                className="px-2 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] font-tech text-xs text-[var(--ink-primary)]"
              >
                <option value={15}>15s 预告</option>
                <option value={30}>30s 副歌</option>
                <option value={45}>45s 完整段</option>
              </select>
              <span className="font-tech text-[11px] text-[var(--accent)]">
                ({startStr} – {endStr})
              </span>
            </div>

            <div className="flex items-center gap-1.5 border-l border-[var(--line-subtle)] pl-4">
              <span className="text-[var(--ink-secondary)]">Veo 画质计费：</span>
              <button
                type="button"
                onClick={() => onUpdateProject({ veoQuality: '360p-draft' })}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-tech border ${
                  quality === '360p-draft'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                }`}
              >
                360p 试拍 (1分/秒)
              </button>
              <button
                type="button"
                onClick={() => onUpdateProject({ veoQuality: '720p-master' })}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-tech border ${
                  quality === '720p-master'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                }`}
              >
                720p 正片 (3分/秒)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="font-tech text-[10px] text-[var(--ink-muted)]">
                共 {project.shots.length} 镜 · {totalDurationSec}s
              </div>
              <div className="font-tech text-sm font-bold text-[var(--accent)]">
                预估 ~{estCredits} Credits
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onLogVideoCredits(
                  estCredits,
                  `${tier} (${quality === '360p-draft' ? '360p' : '720p'} · ${totalDurationSec}s)`,
                  quality
                )
              }
              className="tactile-key px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)]"
            >
              记入积分账本
            </button>
          </div>
        </div>
      </section>

      {/* FINAL OUTPUT QUALITY CONTROL GATE */}
      <section className="hi-fi-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[var(--line-subtle)]">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className={`w-4 h-4 ${
                qcReport.passed ? 'text-[var(--meter-ok)]' : 'text-[var(--meter-warn)]'
              }`}
            />
            <span className="text-xs font-semibold text-[var(--ink-primary)]">
              成品输出全维质检门禁（确保形象一致、微表情自然去 AI 化与合规过审）
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`font-tech text-xs font-bold px-2.5 py-0.5 rounded-full ${
                qcReport.passed
                  ? 'bg-[var(--accent-soft)] text-[var(--meter-ok)]'
                  : 'bg-[var(--accent-soft)] text-[var(--meter-warn)]'
              }`}
            >
              QC {qcReport.score}/100 · {qcReport.passed ? 'PASSED' : '需优化'}
            </span>
            {!qcReport.passed && (
              <button
                type="button"
                onClick={handleAutoFixQc}
                className="tactile-key px-3 py-1 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-[11px] font-semibold"
              >
                一键修复并重编分镜
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {qcReport.items.map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] flex items-start gap-2 text-[11px]"
            >
              {item.status === 'pass' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--meter-ok)] shrink-0 mt-0.5" />
              ) : item.status === 'warn' ? (
                <AlertTriangle className="w-3.5 h-3.5 text-[var(--meter-warn)] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-[var(--heart)] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="font-semibold text-[var(--ink-primary)]">{item.label}</div>
                <div className="text-[10px] text-[var(--ink-secondary)] mt-0.5 leading-snug">
                  {item.detail}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Split: Visual Bible (Ingredients) + Scene Builder Shotlist */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-4 hi-fi-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-subtle)]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
              <ImageIcon className="w-4 h-4 text-[var(--accent)]" />
              <span>Visual Bible · Flow Ingredients 母版</span>
            </div>
            <button
              type="button"
              onClick={() => applyDirectorCompile(directorCfg, tier)}
              className="text-[11px] text-[var(--accent)] hover:underline"
            >
              按导演配置刷新
            </button>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-tech text-[var(--accent)]">
                <span>INGREDIENT #1 · 固定主角定妆参考图</span>
                <button
                  type="button"
                  onClick={() => onCopyText(bible.protagonistPrompt, '已复制 Ingredient #1 提示词')}
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Copy className="w-3 h-3" /> 复制
                </button>
              </div>
              <textarea
                rows={4}
                value={bible.protagonistPrompt}
                onChange={(e) =>
                  onUpdateProject({
                    visualBible: { ...bible, protagonistPrompt: e.target.value },
                  })
                }
                className="w-full bg-transparent text-[11px] leading-relaxed text-[var(--ink-primary)] focus:outline-none resize-none"
              />
            </div>

            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-tech text-[var(--accent)]">
                <span>INGREDIENT #2 · 固定场景光影参考图</span>
                <button
                  type="button"
                  onClick={() => onCopyText(bible.environmentPrompt, '已复制 Ingredient #2 提示词')}
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <Copy className="w-3 h-3" /> 复制
                </button>
              </div>
              <textarea
                rows={4}
                value={bible.environmentPrompt}
                onChange={(e) =>
                  onUpdateProject({
                    visualBible: { ...bible, environmentPrompt: e.target.value },
                  })
                }
                className="w-full bg-transparent text-[11px] leading-relaxed text-[var(--ink-primary)] focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--line-subtle)]">
            <button
              type="button"
              onClick={() =>
                onCopyText(fullFlowVideoPackage, '已复制通过质检的 Flow/Veo 全套导演指令包')
              }
              className="tactile-key w-full py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>一键复制全套 Flow/Veo 导演指令包</span>
            </button>
            <button
              type="button"
              onClick={onExportStudioRenderJson}
              className="tactile-key w-full py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-xs text-[var(--ink-primary)] flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>导出 studio-render 1080p 工程 JSON</span>
            </button>
          </div>
        </section>

        <section className="xl:col-span-8 hi-fi-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <Film className="w-4 h-4 text-[var(--accent)]" />
              <span>Scene Builder 逐镜时间轴 · 独立微表情调控与 MP4 回填（{project.shots.length} 镜）</span>
            </div>
            <span className="font-tech text-[10px] text-[var(--ink-muted)]">
              {formatArtistProducerCredit(boundArtist, project.artistName)}
            </span>
          </div>

          <div className="space-y-3">
            {project.shots.map((shot, idx) => {
              const shotCost = estimateVeoShotCredits(shot.durationSec, quality);
              return (
                <div
                  key={shot.id}
                  className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-tech text-[10px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                        SHOT {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        {shot.section}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={shot.microExpressionId || directorCfg.defaultMicroExpressionId}
                        onChange={(e) => handleSwitchShotExpression(shot, e.target.value)}
                        className="px-2 py-1 rounded-md border border-[var(--accent-border)] bg-[var(--bg-panel)] text-[10px] text-[var(--accent)]"
                        title="本镜微表情脚本"
                      >
                        {MICRO_EXPRESSIONS_6.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            微表情：{ex.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={shot.durationSec}
                        onChange={(e) =>
                          handleUpdateShot(shot.id, { durationSec: Number(e.target.value) })
                        }
                        className="px-2 py-1 rounded-md border border-[var(--line-subtle)] bg-[var(--bg-panel)] font-tech text-[10px] text-[var(--ink-primary)]"
                      >
                        <option value={5}>5s</option>
                        <option value={6}>6s</option>
                        <option value={8}>8s</option>
                        <option value={10}>10s</option>
                      </select>
                      <span className="font-tech text-[10px] text-[var(--accent)]">
                        ~{shotCost}分
                      </span>
                      <button
                        type="button"
                        onClick={() => onCopyText(shot.prompt, `已复制 Shot ${idx + 1} 导演 Prompt`)}
                        className="px-2 py-1 rounded-md border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[10px] text-[var(--ink-primary)] inline-flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>复制词</span>
                      </button>
                      <label className="px-2 py-1 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[10px] font-semibold text-[var(--accent)] inline-flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>{shot.clipFileName ? '更换' : '回填 MP4'}</span>
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) => handleUploadShotClip(shot.id, e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>
                  </div>

                  {shot.sceneBuilderCue && (
                    <div className="text-[11px] text-[var(--ink-secondary)] flex items-center gap-1.5">
                      <Layers className="w-3 h-3 text-[var(--accent)] shrink-0" />
                      <span>{shot.sceneBuilderCue}</span>
                    </div>
                  )}

                  <textarea
                    rows={3}
                    value={shot.prompt}
                    onChange={(e) => handleUpdateShot(shot.id, { prompt: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] leading-relaxed font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />

                  {shot.clipObjectUrl && (
                    <div className="flex items-center gap-3 pt-1">
                      <video
                        src={shot.clipObjectUrl}
                        controls
                        muted
                        loop
                        className="w-40 h-24 rounded-lg object-cover border border-[var(--line-strong)] bg-black"
                      />
                      <div className="text-[11px] text-[var(--meter-ok)] inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>已回填成片片段：{shot.clipFileName}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end pt-3 border-t border-[var(--line-subtle)]">
            <button
              type="button"
              onClick={onNextStage}
              className="tactile-key inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
            >
              <span>质检确认，进入 Stage 05 · 全平台一键宣发包</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
