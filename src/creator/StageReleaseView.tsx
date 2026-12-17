import React from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Image as ImageIcon,
  Share2,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { formatComplianceStamp } from './presets';
import type {
  CreatorProject,
  PosterPlatformId,
  PosterPromptPack,
  VideoPlatformId,
  VideoPlatformPack,
} from './types';

interface StageReleaseViewProps {
  project: CreatorProject;
  onUpdateProject: (patch: Partial<CreatorProject>) => void;
  posterPacks: PosterPromptPack[];
  activePosterPack: PosterPromptPack;
  videoPacks: VideoPlatformPack[];
  activeVideoPack: VideoPlatformPack;
  aiPosterRefining: boolean;
  onAiRefinePosters: () => void;
  onCopyText: (text: string, msg?: string) => void;
  onDownloadReleaseKit: () => void;
  onArchiveToVault: () => void;
}

export const StageReleaseView: React.FC<StageReleaseViewProps> = ({
  project,
  onUpdateProject,
  posterPacks,
  activePosterPack,
  videoPacks,
  activeVideoPack,
  aiPosterRefining,
  onAiRefinePosters,
  onCopyText,
  onDownloadReleaseKit,
  onArchiveToVault,
}) => {
  const activePosterPrompt =
    project.aiCustomPosters?.[activePosterPack.platform] || activePosterPack.promptForAi;

  const fullVideoCopy = `${activeVideoPack.title}\n\n${activeVideoPack.caption}\n\n${activeVideoPack.hashtags.join(' ')}`;

  return (
    <div className="space-y-5">
      <section className="hi-fi-stage rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
            STAGE 05 · MULTI-PLATFORM RELEASE KIT
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] mt-0.5">
            全平台宣发矩阵与发行档案打包
          </h2>
          <div className="mt-1.5 inline-flex items-center gap-1.5 font-tech text-[10px] text-[var(--ink-secondary)]">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span>{formatComplianceStamp(null, project.artistName)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownloadReleaseKit}
            className="tactile-key inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出全套发行档案 (.md)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdateProject({ workflowStatus: 'released' });
              onArchiveToVault();
            }}
            className="tactile-key inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>标记已发行并归档</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 6 cols: AI Art Poster Prompts (4 platforms) */}
        <section className="lg:col-span-6 hi-fi-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <ImageIcon className="w-4 h-4 text-[var(--accent)]" />
              <span>AI 唱片宣发大片生图词（4 平台定制）</span>
            </div>
            <button
              type="button"
              disabled={aiPosterRefining}
              onClick={onAiRefinePosters}
              className="tactile-key inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)] disabled:opacity-50"
            >
              <Sparkles className="w-3 h-3" />
              <span>{aiPosterRefining ? 'AI 定制中...' : 'AI 深度定制 4 平台词'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {posterPacks.map((pack) => {
              const active = project.activePosterPlatform === pack.platform;
              return (
                <button
                  key={pack.platform}
                  type="button"
                  onClick={() =>
                    onUpdateProject({ activePosterPlatform: pack.platform as PosterPlatformId })
                  }
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {pack.label} · {pack.ratio}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3.5 space-y-2.5">
            <div className="text-[11px] text-[var(--ink-secondary)]">{activePosterPack.usageTip}</div>
            <pre className="text-[11px] leading-relaxed text-[var(--ink-primary)] whitespace-pre-wrap font-mono max-h-64 overflow-y-auto custom-scroll">
              {activePosterPrompt}
            </pre>
            <button
              type="button"
              onClick={() =>
                onCopyText(activePosterPrompt, `已复制 ${activePosterPack.label} 生图提示词`)
              }
              className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[11px] font-semibold"
            >
              <Copy className="w-3 h-3" />
              <span>复制当前平台生图提示词</span>
            </button>
          </div>
        </section>

        {/* Right 6 cols: Video & Social Copy Matrix (5 platforms) */}
        <section className="lg:col-span-6 hi-fi-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <Video className="w-4 h-4 text-[var(--accent)]" />
              <span>视频号 / 抖音 / YouTube 宣发文案包</span>
            </div>
            <span className="font-tech text-[10px] text-[var(--ink-muted)]">
              {activeVideoPack.ratio}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {videoPacks.map((pack) => {
              const active = project.activeVideoPlatform === pack.platform;
              return (
                <button
                  key={pack.platform}
                  type="button"
                  onClick={() =>
                    onUpdateProject({ activeVideoPlatform: pack.platform as VideoPlatformId })
                  }
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {pack.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-4 space-y-3">
            <div>
              <div className="font-tech text-[9px] uppercase text-[var(--ink-muted)]">发布标题</div>
              <div className="text-sm font-semibold text-[var(--ink-primary)] mt-0.5">
                {activeVideoPack.title}
              </div>
            </div>
            <div>
              <div className="font-tech text-[9px] uppercase text-[var(--ink-muted)]">正文文案</div>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)] whitespace-pre-line mt-0.5">
                {activeVideoPack.caption}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeVideoPack.hashtags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[10px] text-[var(--accent)]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                onCopyText(fullVideoCopy, `已复制 ${activeVideoPack.label} 完整宣发文案`)
              }
              className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[11px] font-semibold"
            >
              <Share2 className="w-3 h-3" />
              <span>一键复制标题 + 正文 + 标签</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
