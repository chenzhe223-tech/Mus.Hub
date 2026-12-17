import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Disc3,
  ExternalLink,
  FolderSync,
  Headphones,
  Layers,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Star,
  Upload,
} from 'lucide-react';
import {
  buildRevisionCommand,
  buildSectionPaintingCommand,
  buildTrackExtendCommand,
  calcAverageScore,
  COMMON_REVISION_ISSUES,
  FLOW_CREDIT_RULES,
  formatMmSs,
  INDUSTRY_CRITERIA,
} from './presets';
import type { AudioTake, CreatorProject, IndustryScore, VirtualArtist } from './types';

interface StageFlowSelectViewProps {
  project: CreatorProject;
  boundArtist: VirtualArtist | null;
  onUpdateProject: (patch: Partial<CreatorProject>) => void;
  allInOneSongCommand: string;
  takes: AudioTake[];
  activeTake: AudioTake | null;
  playingId: string | null;
  inboxStatus: { loading: boolean; dirPath: string; count: number; error: string | null };
  onSyncInbox: (silent?: boolean) => void;
  onUploadLocalAudio: (files: FileList | null) => void;
  onSelectTake: (id: string) => void;
  onTogglePlayTake: (take: AudioTake) => void;
  onUpdateTakeScore: (takeId: string, key: keyof IndustryScore, val: number) => void;
  onToggleTakeIssue: (takeId: string, issueId: string) => void;
  onUpdateTakeNote: (takeId: string, note: string) => void;
  onSetFinalTake: (takeId: string) => void;
  onLogCredits: (kind: 'song' | 'section-refine' | 'stem', credits: number, label: string) => void;
  onAiRevise: () => void;
  aiRevising: boolean;
  aiRevisionOutput: { diagnosisZh: string; revisionCommand: string; engineLabel: string } | null;
  onSaveWorkToVault: () => void;
  onNextToPoster: () => void;
  onCopyText: (text: string, msg?: string) => void;
}

const SECTION_TARGETS = ['Intro 前奏', 'Verse 主歌', 'Chorus 副歌', 'Bridge 桥段', 'Outro 尾奏'];
const STEM_CHANNELS = ['Vocals 人声干声', 'Drums 鼓组', 'Bass 低频贝斯', 'Instruments 器乐伴奏'];

export const StageFlowSelectView: React.FC<StageFlowSelectViewProps> = ({
  project,
  boundArtist,
  onUpdateProject,
  allInOneSongCommand,
  takes,
  activeTake,
  playingId,
  inboxStatus,
  onSyncInbox,
  onUploadLocalAudio,
  onSelectTake,
  onTogglePlayTake,
  onUpdateTakeScore,
  onToggleTakeIssue,
  onUpdateTakeNote,
  onSetFinalTake,
  onLogCredits,
  onAiRevise,
  aiRevising,
  aiRevisionOutput,
  onSaveWorkToVault,
  onNextToPoster,
  onCopyText,
}) => {
  const [cmdTab, setCmdTab] = useState<'full' | 'section' | 'stems'>('full');
  const [sectionTarget, setSectionTarget] = useState(SECTION_TARGETS[2]);
  const [sectionFocus, setSectionFocus] = useState(
    'Elevate the chorus vocal presence, add lush warm analog strings behind the hook, and tighten the low-end kick punch'
  );

  const sectionCommand = useMemo(
    () => buildSectionPaintingCommand(sectionTarget, sectionFocus, true),
    [sectionTarget, sectionFocus]
  );

  const extendCommand = useMemo(
    () => buildTrackExtendCommand(project, boundArtist),
    [project, boundArtist]
  );

  const activeRevisionCmd = useMemo(() => {
    if (aiRevisionOutput?.revisionCommand) return aiRevisionOutput.revisionCommand;
    if (!activeTake) return '';
    return buildRevisionCommand(activeTake);
  }, [activeTake, aiRevisionOutput]);

  const toggleStemMarked = (stemName: string) => {
    const prev = project.stemsExported || [];
    const next = prev.includes(stemName)
      ? prev.filter((x) => x !== stemName)
      : [...prev, stemName];
    onUpdateProject({ stemsExported: next });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left 5 cols: Flow Music Latest Rule Command Console */}
      <section className="xl:col-span-5 hi-fi-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
          <div>
            <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
              FLOW MUSIC · LYRIA COMMANDS
            </div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)] mt-0.5">
              新规则作曲 / 局部精修 / 分轨指令台
            </h2>
          </div>
          <a
            href="https://labs.google/fx/tools/music-fx"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[10px] text-[var(--ink-secondary)] hover:text-[var(--accent)]"
          >
            <span>打开 Flow</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* 3 Mode Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl hi-fi-inset">
          {[
            { id: 'full' as const, label: '新曲生成 (-5分)' },
            { id: 'section' as const, label: '精修 / 续写 (-3分)' },
            { id: 'stems' as const, label: '分轨 / 参考音' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCmdTab(t.id)}
              className={`py-1.5 rounded-lg text-[11px] font-medium transition ${
                cmdTab === t.id
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {cmdTab === 'full' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md border border-[var(--line-strong)] bg-[var(--bg-inset)] font-tech text-[10px] text-[var(--ink-primary)]">
                全新独立曲目 · 防续写串歌
              </span>
              <span className="px-2 py-0.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] font-tech text-[10px] text-[var(--accent)] font-semibold">
                {(project.songLengthMode || 'full') === 'demo'
                  ? '短版 Demo（1:00–1:30）'
                  : '完整单曲（3:20–3:55）'}
              </span>
              {boundArtist && (
                <span className="px-2 py-0.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[10px] text-[var(--ink-primary)]">
                  声纹锁：<strong className="text-[var(--accent)]">{boundArtist.stageName}</strong>（{boundArtist.consistencyCode}）
                </span>
              )}
            </div>
            <pre className="p-3.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[11px] leading-relaxed text-[var(--ink-primary)] whitespace-pre-wrap max-h-72 overflow-y-auto custom-scroll font-mono">
              {allInOneSongCommand}
            </pre>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    allInOneSongCommand,
                    (project.songLengthMode || 'full') === 'demo'
                      ? '已复制全新 Demo 指令（请在 Flow 新建独立任务粘贴）'
                      : '已复制全新完整单曲指令（请在 Flow 新建独立任务粘贴）'
                  )
                }
                className="tactile-key py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {(project.songLengthMode || 'full') === 'demo'
                    ? '复制全新 Demo 指令'
                    : '复制全新完整曲指令'}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onLogCredits(
                    'song',
                    FLOW_CREDIT_RULES.songGenerate,
                    `出曲《${project.title || '未命名'}》`
                  )
                }
                className="tactile-key py-2.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
              >
                已去生成 · 记 -5 积分
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--ink-muted)] px-1">
              <span>在 Flow 中请新开独立曲目粘贴，勿在上一首歌卡片上点 Extend</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateProject({
                    songLengthMode: (project.songLengthMode || 'full') === 'full' ? 'demo' : 'full',
                  })
                }
                className="shrink-0 text-[var(--accent)] hover:underline"
              >
                {(project.songLengthMode || 'full') === 'full' ? '切为 Demo' : '切回完整版'}
              </button>
            </div>
          </div>
        )}

        {cmdTab === 'section' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {SECTION_TARGETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSectionTarget(sec)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] ${
                    sectionTarget === sec
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={sectionFocus}
              onChange={(e) => setSectionFocus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <pre className="p-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[11px] whitespace-pre-wrap text-[var(--ink-secondary)] font-mono">
              {sectionCommand}
            </pre>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onCopyText(sectionCommand, '已复制局部精修对话指令')}
                className="tactile-key py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制局部指令</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onLogCredits(
                    'section-refine',
                    FLOW_CREDIT_RULES.sectionRefine,
                    `局部精修 ${sectionTarget}`
                  )
                }
                className="tactile-key py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
              >
                记 -3 局部精修
              </button>
            </div>

            {/* Flow Extend moved strictly here for existing short takes */}
            <div className="pt-3 mt-1 border-t border-[var(--line-subtle)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[var(--ink-primary)]">
                  同曲续写加长（Flow Extend）
                </span>
                <span className="font-tech text-[10px] text-[var(--meter-warn)]">
                  仅用于补长同一首短音频，勿用于写新歌
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    extendCommand,
                    '已复制「同曲续写加长（Flow Extend）」指令（仅对当前短音轨使用）'
                  )
                }
                className="w-full py-2 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--accent)]"
              >
                复制「当前短曲向后续写至 3:30+」指令
              </button>
            </div>
          </div>
        )}

        {cmdTab === 'stems' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Flow Music Stem 分轨归档清单</span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                在 Flow Music 中拆分独立人声与伴奏轨后，勾选此处作为母带归档记录（纯伴奏轨可用于 MV 预告片铺底，干声可用于声纹二创）。
              </p>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {STEM_CHANNELS.map((stem) => {
                  const checked = (project.stemsExported || []).includes(stem);
                  return (
                    <button
                      key={stem}
                      type="button"
                      onClick={() => toggleStemMarked(stem)}
                      className={`px-2.5 py-2 rounded-lg border text-left text-[11px] flex items-center justify-between ${
                        checked
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      <span className="truncate">{stem}</span>
                      {checked && <Check className="w-3 h-3 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-3 space-y-1.5">
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                Sing-to-Song / 音频参考指引
              </div>
              <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                可直接将本平台「AI 声纹」或「哼唱录音」导出的小样上传至 Flow Music 作为 Audio Reference，再粘贴上方「整曲生成」指令，即可锁定你的个人旋律走向。
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Right 7 cols: Local Inbox + A/B Blind Test + 5-Dim Industry Review */}
      <section className="xl:col-span-7 hi-fi-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line-subtle)]">
          <div>
            <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
              INBOX & A/B MASTERING REVIEW
            </div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)] mt-0.5">
              收件箱音频导入 · 多 Take 盲测对比 · 5 维行业评审
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSyncInbox(false)}
              disabled={inboxStatus.loading}
              className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)]"
            >
              <FolderSync className={`w-3.5 h-3.5 text-[var(--accent)] ${inboxStatus.loading ? 'animate-spin' : ''}`} />
              <span>扫描本地 Inbox ({inboxStatus.count})</span>
            </button>
            <label className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>手动拖入音频</span>
              <input
                type="file"
                accept="audio/*"
                multiple
                className="hidden"
                onChange={(e) => onUploadLocalAudio(e.target.files)}
              />
            </label>
          </div>
        </div>

        {/* Take Switcher Strip (A/B/C Blind Comparison) */}
        {takes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-inset)] p-8 text-center space-y-2">
            <Headphones className="w-7 h-7 text-[var(--accent)] mx-auto opacity-80" />
            <div className="text-xs font-medium text-[var(--ink-primary)]">
              尚未导入 Flow 生成的音频 Take
            </div>
            <p className="text-[11px] text-[var(--ink-muted)] max-w-md mx-auto leading-relaxed">
              将 Flow Music 下载的 MP3/WAV 放入 <code className="font-tech">{inboxStatus.dirPath}</code> 点击扫描，或直接点击右上角「手动拖入音频」进行 A/B 盲测打分。
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {takes.map((take, idx) => {
                const isSelected = activeTake?.id === take.id;
                const isPlayingThis = playingId === take.id;
                const avg = calcAverageScore(take.scores);
                return (
                  <div
                    key={take.id}
                    onClick={() => onSelectTake(take.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                      isSelected
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-tech text-[10px] font-semibold text-[var(--accent)]">
                        TAKE {String.fromCharCode(65 + (idx % 26))}
                      </span>
                      <div className="flex items-center gap-1">
                        {take.durationSec > 0 && take.durationSec < 150 && (project.songLengthMode || 'full') === 'full' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCmdTab('section');
                            }}
                            title="该音频偏短，点击切换到左侧「同曲续写加长」"
                            className="font-tech text-[9px] px-1.5 py-0.5 rounded bg-[var(--meter-warn)]/15 text-[var(--meter-warn)] border border-[var(--meter-warn)]/40"
                          >
                            偏短 {formatMmSs(take.durationSec)}
                          </button>
                        )}
                        {take.isFinal && (
                          <span className="font-tech text-[9px] px-1.5 py-0.5 rounded bg-[var(--meter-ok)] text-[var(--accent-ink)] font-bold">
                            FINAL
                          </span>
                        )}
                        {avg > 0 && (
                          <span className="font-tech text-[10px] text-[var(--ink-primary)]">
                            {avg}★
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs font-medium text-[var(--ink-primary)] truncate" title={take.fileName}>
                      {take.fileName}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePlayTake(take);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-panel)] border border-[var(--line-subtle)] text-[10px] text-[var(--ink-primary)]"
                      >
                        {isPlayingThis ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        <span>{isPlayingThis ? '暂停' : '试听'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetFinalTake(take.id);
                        }}
                        className={`text-[10px] font-medium ${
                          take.isFinal
                            ? 'text-[var(--meter-ok)]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--accent)]'
                        }`}
                      >
                        {take.isFinal ? '已定稿' : '设为定稿'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 5-Dim Review Console for Active Take */}
            {activeTake && (
              <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>当前评审：{activeTake.fileName}</span>
                  </div>
                  <span className="font-tech text-xs text-[var(--accent)]">
                    综合均分 {calcAverageScore(activeTake.scores) || '--'} / 5.0
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {INDUSTRY_CRITERIA.map((c) => {
                    const score = activeTake.scores[c.key] || 0;
                    return (
                      <div
                        key={c.key}
                        className="p-2.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-[var(--ink-primary)]">
                            {c.label}
                          </div>
                          <div className="text-[10px] text-[var(--ink-muted)] truncate">{c.hint}</div>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => onUpdateTakeScore(activeTake.id, c.key, n)}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  n <= score
                                    ? 'fill-[var(--accent)] text-[var(--accent)]'
                                    : 'text-[var(--line-strong)]'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Common Revision Tags */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-[var(--ink-secondary)]">快速标注痛点（自动编译返修词）：</div>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_REVISION_ISSUES.map((iss) => {
                      const active = activeTake.issues.includes(iss.id);
                      return (
                        <button
                          key={iss.id}
                          type="button"
                          onClick={() => onToggleTakeIssue(activeTake.id, iss.id)}
                          className={`px-2 py-1 rounded-lg border text-[10px] transition ${
                            active
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                              : 'border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {iss.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={activeTake.customRevisionNote}
                    onChange={(e) => onUpdateTakeNote(activeTake.id, e.target.value)}
                    placeholder="补充主观听感（如：副歌弦乐再厚一点、尾奏慢两秒淡出）..."
                    className="flex-1 px-3 py-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-xs text-[var(--ink-primary)]"
                  />
                  <button
                    type="button"
                    disabled={aiRevising}
                    onClick={onAiRevise}
                    className="tactile-key px-3.5 py-2 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)] inline-flex items-center justify-center gap-1 shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiRevising ? '生成诊断中...' : 'AI 生成返修指令'}</span>
                  </button>
                </div>

                {activeRevisionCmd && (
                  <div className="p-3 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-panel)] space-y-2">
                    {aiRevisionOutput?.diagnosisZh && (
                      <p className="text-[11px] text-[var(--accent)]">{aiRevisionOutput.diagnosisZh}</p>
                    )}
                    <pre className="text-[11px] text-[var(--ink-secondary)] whitespace-pre-wrap font-mono">
                      {activeRevisionCmd}
                    </pre>
                    <button
                      type="button"
                      onClick={() => onCopyText(activeRevisionCmd, '已复制定向返修指令')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                    >
                      <Copy className="w-3 h-3" />
                      <span>复制返修指令发给 Flow Music</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions: Save & Enter Visual Production */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--line-subtle)]">
          <button
            type="button"
            onClick={onSaveWorkToVault}
            className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-xs font-medium text-[var(--ink-primary)]"
          >
            <Disc3 className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>归档母带到资产库</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdateProject({ workflowStatus: 'visualizing' });
              onNextToPoster();
            }}
            className="tactile-key inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)] text-xs font-semibold"
          >
            <span>进入 Stage 03 · 动态海报与视觉制片</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
};
