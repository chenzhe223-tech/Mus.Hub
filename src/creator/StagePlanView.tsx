import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Layers,
  Music2,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  formatArtistProducerCredit,
  MUSIC_RECIPES,
  TEMPO_OPTIONS,
  VOCAL_OPTIONS,
} from './presets';
import type {
  AlbumProject,
  AlbumTrackSlot,
  CreatorProject,
  QualityCheckItem,
  VirtualArtist,
} from './types';

interface StagePlanViewProps {
  project: CreatorProject;
  artists: VirtualArtist[];
  boundArtist: VirtualArtist | null;
  onSelectArtist: (artistId: string) => void;
  ideaInput: string;
  onIdeaInputChange: (val: string) => void;
  onUpdateProject: (patch: Partial<CreatorProject>) => void;
  onGenerateBrief: (customIdea?: string) => void;
  aiPlanning: boolean;
  aiEngineLabel: string;
  qualityChecks: QualityCheckItem[];
  warnCount: number;
  linkedAlbum: AlbumProject | null;
  onSwitchAlbumTrack: (album: AlbumProject, track: AlbumTrackSlot) => void;
  onNextStage: () => void;
}

const STRUCTURE_TAGS = ['[Intro]', '[Verse 1]', '[Pre-Chorus]', '[Chorus]', '[Verse 2]', '[Bridge]', '[Outro]'];

export const StagePlanView: React.FC<StagePlanViewProps> = ({
  project,
  artists,
  boundArtist,
  onSelectArtist,
  ideaInput,
  onIdeaInputChange,
  onUpdateProject,
  onGenerateBrief,
  aiPlanning,
  aiEngineLabel,
  qualityChecks,
  warnCount,
  linkedAlbum,
  onSwitchAlbumTrack,
  onNextStage,
}) => {
  const fullCredit = formatArtistProducerCredit(boundArtist, project.artistName);

  const handleInsertStructureTag = (tag: string) => {
    const base = project.lyrics.trimEnd();
    const next = base ? `${base}\n\n${tag}\n` : `${tag}\n`;
    onUpdateProject({ lyrics: next });
  };

  return (
    <div className="space-y-5">
      {/* Album Context Ribbon (when editing a track inside an Album/EP) */}
      {linkedAlbum && (
        <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Layers className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <div className="min-w-0">
              <div className="font-tech text-[10px] uppercase tracking-wider text-[var(--accent)]">
                ALBUM TRACK MODE · {linkedAlbum.title}
              </div>
              <div className="text-xs text-[var(--ink-primary)] truncate">
                {linkedAlbum.concept}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {linkedAlbum.tracks.map((t) => {
              const active = project.albumTrackId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSwitchAlbumTrack(linkedAlbum, t)}
                  className={`px-2 py-1 rounded-lg font-tech text-[10px] border transition shrink-0 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'border-[var(--line-strong)] bg-[var(--bg-panel)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                  title={t.title}
                >
                  {String(t.trackNumber).padStart(2, '0')}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Idea Composer */}
      <section className="hi-fi-panel rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
              STAGE 01 · A&R CONCEPT & LYRICS
            </div>
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink-primary)] mt-0.5">
              一句话立项，AI 编制完整唱片企划与可唱结构歌词
            </h2>
          </div>
          <span className="font-tech text-[10px] px-2.5 py-1 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
            {aiEngineLabel}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <textarea
            rows={2}
            value={ideaInput}
            onChange={(e) => onIdeaInputChange(e.target.value)}
            placeholder="描述画面、情绪、场景或想致敬的音乐氛围（如：秋夜沿海公路开车回城，80年代复古合成器与温柔女声，副歌抓耳适合 30 秒短视频）..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] resize-none"
          />
          <button
            type="button"
            disabled={aiPlanning}
            onClick={() => onGenerateBrief()}
            className="tactile-key px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-55"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{aiPlanning ? 'AI 制作人精修中...' : '生成 / 精修全案'}</span>
          </button>
        </div>

        {project.referenceSourceNote && (
          <div className="rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[var(--ink-secondary)] truncate">
              <strong className="text-[var(--accent)] mr-1.5">已注入参考基因:</strong>
              {project.referenceSourceNote}
            </span>
            <button
              type="button"
              onClick={() => onUpdateProject({ referenceSourceNote: '' })}
              className="text-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] shrink-0"
            >
              清除
            </button>
          </div>
        )}
      </section>

      {/* Main 2-Col Brief & Lyrics Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 6 cols: Musical DNA & Metadata */}
        <section className="lg:col-span-6 hi-fi-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-subtle)]">
            <span className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              曲目档案与编曲配方
            </span>
            <span className="font-tech text-[10px] text-[var(--ink-muted)]">{fullCredit}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--ink-secondary)]">单曲名称</span>
              <input
                type="text"
                value={project.title}
                onChange={(e) => onUpdateProject({ title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--ink-secondary)]">
                签约数字人主唱（锁定固定角色与声纹）
              </span>
              <select
                value={project.artistId || ''}
                onChange={(e) => onSelectArtist(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
              >
                <option value="">自由署名（不锁固定数字人）</option>
                {artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.stageName} ({a.consistencyCode} · {a.laneLabel})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--ink-secondary)]">独立曲风标签（支持跨风格自由填写）</span>
              <input
                type="text"
                value={project.customGenreLabel || ''}
                onChange={(e) => onUpdateProject({ customGenreLabel: e.target.value })}
                placeholder="如：华语复古 R&B / 欧美灵魂流行 / 洗脑 Funk-Pop"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-[var(--ink-secondary)]">
                署名艺人（自动附带 Produced by DAVYLAB）
              </span>
              <input
                type="text"
                value={project.artistName}
                onChange={(e) => onUpdateProject({ artistName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          {boundArtist && (
            <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-2.5 flex items-center gap-3 text-[11px]">
              <img
                src={boundArtist.avatarDataUrl}
                alt={boundArtist.stageName}
                className="w-9 h-9 rounded-lg object-cover border border-[var(--line-strong)] shrink-0"
              />
              <div className="min-w-0">
                <div className="font-semibold text-[var(--ink-primary)]">
                  双锁定生效：{boundArtist.stageName}（{boundArtist.consistencyCode}）
                </div>
                <div className="text-[10px] text-[var(--ink-secondary)] truncate">
                  Flow 声纹 DNA 与 Veo 角色外形锁已自动注入，确保与该歌手其他作品保持一致
                </div>
              </div>
            </div>
          )}

          {/* Recipe Grid */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-[var(--ink-secondary)]">风格配方（决定编曲骨架与视觉底色）</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MUSIC_RECIPES.map((r) => {
                const active = project.recipeId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() =>
                      onUpdateProject({
                        recipeId: r.id,
                        tempoLevel: r.tempoLevel,
                        moodText: r.mood,
                      })
                    }
                    className={`p-2.5 rounded-xl border text-left transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                      {r.name}
                    </div>
                    <div className="font-tech text-[10px] text-[var(--ink-muted)] mt-0.5">
                      {r.bpm} BPM · {r.sceneTag}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vocal + Tempo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-[11px] text-[var(--ink-secondary)]">人声配置</span>
              <div className="grid grid-cols-2 gap-1.5">
                {VOCAL_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() =>
                      onUpdateProject({
                        vocalType: v.id,
                        lyrics: v.id === 'instrumental' ? '' : project.lyrics,
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition ${
                      project.vocalType === v.id
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] text-[var(--ink-secondary)]">速度律动</span>
              <div className="grid grid-cols-2 gap-1.5">
                {TEMPO_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdateProject({ tempoLevel: t.id })}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] transition ${
                      project.tempoLevel === t.id
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {t.label} ({t.bpm})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Song Length Spec (Default: Full Commercial Track) */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-[var(--ink-secondary)]">曲目时长规格</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'full' as const, label: '完整单曲（默认）', sub: '3:20–3:55 · 双主副歌全结构' },
                { id: 'demo' as const, label: '短版 Demo 试听', sub: '1:00–1:30 · 仅在需要试样时选' },
              ].map((opt) => {
                const active = (project.songLengthMode || 'full') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateProject({ songLengthMode: opt.id })}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <div className={`text-xs font-semibold ${active ? 'text-[var(--accent)]' : 'text-[var(--ink-primary)]'}`}>
                      {opt.label}
                    </div>
                    <div className="font-tech text-[10px] text-[var(--ink-muted)] mt-0.5">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--ink-secondary)]">核心视觉意象（自动同步至海报、宣传片与 MV）</span>
              <input
                type="text"
                value={project.coreImagery}
                onChange={(e) => onUpdateProject({ coreImagery: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-[var(--ink-secondary)]">单曲精神内核 / 宣发金句</span>
              <input
                type="text"
                value={project.spiritNote}
                onChange={(e) => onUpdateProject({ spiritNote: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>
        </section>

        {/* Right 6 cols: Structured Lyrics + Pre-Flight QC Gate */}
        <section className="lg:col-span-6 space-y-4">
          <div className="hi-fi-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ink-primary)]">
                结构化歌词（严格对应 Flow Music Lyria 段落解析）
              </span>
              <span className="font-tech text-[10px] text-[var(--ink-muted)]">
                {project.vocalType === 'instrumental' ? '纯音乐模式' : `${project.lyrics.length} 字`}
              </span>
            </div>

            {project.vocalType !== 'instrumental' && (
              <div className="flex flex-wrap gap-1.5">
                {STRUCTURE_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleInsertStructureTag(tag)}
                    className="px-2 py-0.5 rounded-md border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] font-tech text-[10px] text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            )}

            <textarea
              rows={11}
              disabled={project.vocalType === 'instrumental'}
              value={project.lyrics}
              onChange={(e) => onUpdateProject({ lyrics: e.target.value })}
              placeholder={
                project.vocalType === 'instrumental'
                  ? '当前为纯音乐模式，已自动屏蔽歌词以防止 Flow Music 误加入人声。'
                  : '输入或编辑包含 [Verse 1] / [Chorus] / [Bridge] 标记的原创歌词...'
              }
              className="w-full px-3.5 py-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs leading-relaxed font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50"
            />
          </div>

          {/* Pre-Flight Anti-Waste QC Gate */}
          <div className="hi-fi-panel rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
                <span>Flow 出曲前置质检闸门（防废片省积分）</span>
              </div>
              <span
                className={`font-tech text-[10px] px-2 py-0.5 rounded-full ${
                  warnCount === 0
                    ? 'bg-[var(--accent-soft)] text-[var(--meter-ok)]'
                    : 'bg-[var(--accent-soft)] text-[var(--meter-warn)]'
                }`}
              >
                {warnCount === 0 ? 'ALL CLEAR' : `${warnCount} 项待优化`}
              </span>
            </div>

            <div className="space-y-1.5">
              {qualityChecks.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-[var(--bg-inset)] border border-[var(--line-subtle)]"
                >
                  {item.status === 'pass' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--meter-ok)] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-[var(--meter-warn)] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <span className="font-medium text-[var(--ink-primary)] mr-1.5">
                      {item.label}：
                    </span>
                    <span className="text-[var(--ink-secondary)]">{item.detail}</span>
                  </div>
                </div>
              ))}
            </div>

            {project.aiQcSummary && (
              <div className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-2 text-[11px] text-[var(--ink-primary)]">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--accent)]">
                  <Sparkles className="w-3 h-3" />
                  <span>AI 制作人复核（{project.aiQcSummary.engineLabel}）</span>
                </div>
                <p className="mt-1 text-[var(--ink-secondary)]">{project.aiQcSummary.summary}</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                onUpdateProject({ briefConfirmed: true, workflowStatus: 'generating' });
                onNextStage();
              }}
              className="tactile-key w-full py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)] text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <span>确认企划，进入 Stage 02 · Flow 指令生成与选曲盲测</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
