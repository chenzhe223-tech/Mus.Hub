import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Disc3,
  Download,
  Film,
  Image as ImageIcon,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Wand2,
} from 'lucide-react';
import type { Song } from '../types';
import {
  COMMON_REVISION_ISSUES,
  INDUSTRY_CRITERIA,
  MUSIC_RECIPES,
  TEMPO_OPTIONS,
  VOCAL_OPTIONS,
  buildAllInOneFlowMusicCommand,
  buildAllInOneMtvCommand,
  buildMtvShots,
  buildPosterPromptsForAi,
  buildRevisionCommand,
  buildVideoPlatformPacks,
  calcAverageScore,
  extractHeroLyricLine,
  formatMmSs,
  parseIdeaIntoProject,
  runBriefQualityChecks,
} from './presets';
import {
  getDaysUntilMonthReset,
  loadCreatorProject,
  loadCreditLedger,
  saveCreatorProject,
  saveCreditLedger,
} from './storage';
import type {
  AudioTake,
  CreatorProject,
  FlowCreditLedger,
  IndustryScore,
  MtvMode,
  ReleaseChannel,
} from './types';

interface CreatorViewProps {
  authorName: string;
  onSendToStudio: (song: Song) => void;
  showToast: (msg: string) => void;
}

const DEFAULT_SCORES: IndustryScore = {
  hook: 4,
  lyricFit: 4,
  arrangement: 4,
  vocalTexture: 4,
  cleanMix: 4,
};

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const CreatorView: React.FC<CreatorViewProps> = ({
  authorName,
  onSendToStudio,
  showToast,
}) => {
  const [ledger, setLedger] = useState<FlowCreditLedger>(() => loadCreditLedger());
  const [project, setProject] = useState<CreatorProject>(() => loadCreatorProject());
  const [ideaInput, setIdeaInput] = useState<string>(() => project.userIdea);
  const [takes, setTakes] = useState<AudioTake[]>([]);
  const [activeTakeId, setActiveTakeId] = useState<string | null>(null);
  const [playingTakeId, setPlayingTakeId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAllInOnePreview, setShowAllInOnePreview] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveCreditLedger(ledger);
  }, [ledger]);

  useEffect(() => {
    saveCreatorProject(project);
  }, [project]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const activeRecipe = useMemo(
    () => MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0],
    [project.recipeId]
  );

  const qualityChecks = useMemo(() => runBriefQualityChecks(project), [project]);
  const warnCount = useMemo(
    () => qualityChecks.filter((q) => q.status === 'warn').length,
    [qualityChecks]
  );

  const allInOneSongCommand = useMemo(() => buildAllInOneFlowMusicCommand(project), [project]);
  const allInOneMtvCommand = useMemo(() => buildAllInOneMtvCommand(project), [project]);
  const posterPacks = useMemo(() => buildPosterPromptsForAi(project), [project]);
  const videoPlatformPacks = useMemo(() => buildVideoPlatformPacks(project), [project]);

  const activePosterPack = useMemo(
    () =>
      posterPacks.find((p) => p.platform === project.activePosterPlatform) || posterPacks[0],
    [posterPacks, project.activePosterPlatform]
  );

  const activeVideoPack = useMemo(
    () =>
      videoPlatformPacks.find((p) => p.platform === project.activeVideoPlatform) ||
      videoPlatformPacks[0],
    [videoPlatformPacks, project.activeVideoPlatform]
  );

  const activeTake = useMemo(
    () => takes.find((t) => t.id === activeTakeId) || takes.find((t) => t.isFinal) || takes[0] || null,
    [takes, activeTakeId]
  );

  const finalTake = useMemo(
    () => takes.find((t) => t.isFinal) || takes[0] || null,
    [takes]
  );

  const remainingCredits = Math.max(0, ledger.monthlyLimit - ledger.usedCredits);
  const estSongsLeft = Math.floor(remainingCredits / 5);
  const daysLeft = getDaysUntilMonthReset();

  const handleCopy = async (text: string, key: string, msg = '已复制，可直接粘贴使用') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(msg);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      showToast('复制失败，请手动全选复制');
    }
  };

  const handleGenerateBriefFromIdea = (customText?: string) => {
    const raw = (customText ?? ideaInput).trim();
    if (!raw) {
      showToast('先写一句你想做的歌，再点击生成方案');
      return;
    }
    setIdeaInput(raw);
    setProject((prev) => parseIdeaIntoProject(raw, prev));
    showToast('已整理好《创作确认单》，请先核对质检项');
  };

  const handleConfirmBrief = () => {
    setProject((prev) => ({ ...prev, briefConfirmed: true }));
    showToast('需求已确认！现在可以一键复制「全量生歌指令」去 Flow Music 了');
  };

  const handleLogSongCredits = (songsCount: number) => {
    const cost = songsCount * 5;
    setLedger((prev) => ({
      ...prev,
      usedCredits: Math.min(prev.monthlyLimit, prev.usedCredits + cost),
      songsGenerated: prev.songsGenerated + songsCount,
    }));
    showToast(`已记账：+${songsCount} 首（估算消耗 ${cost} 积分）`);
  };

  const handleImportAudio = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const incoming = Array.from(files).slice(0, 12 - takes.length);
    if (incoming.length === 0) {
      showToast('最多同时导入 12 个版本对比');
      return;
    }

    incoming.forEach((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      const probe = new Audio(objectUrl);
      probe.addEventListener('loadedmetadata', () => {
        const dur = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 180;
        const take: AudioTake = {
          id: `take_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          fileName: file.name,
          objectUrl,
          durationSec: dur,
          scores: { ...DEFAULT_SCORES },
          issues: [],
          customRevisionNote: '',
          isFinal: takes.length === 0 && idx === 0,
        };
        setTakes((prev) => {
          const next = [...prev, take];
          if (!activeTakeId) setActiveTakeId(take.id);
          return next;
        });
      });
    });
    showToast(`已导入 ${incoming.length} 首音频，点击即可试听评审`);
  };

  const handleTogglePlay = (take: AudioTake) => {
    if (playingTakeId === take.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingTakeId(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(take.objectUrl);
    audio.onended = () => setPlayingTakeId(null);
    audioRef.current = audio;
    audio.play().catch(() => showToast('播放失败'));
    setPlayingTakeId(take.id);
    setActiveTakeId(take.id);
  };

  const handlePlayHighlight = () => {
    if (!finalTake) {
      showToast('请先在上方导入你的成品音频');
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(finalTake.objectUrl);
    audio.currentTime = Math.min(project.highlightStartSec, Math.max(0, finalTake.durationSec - 5));
    audio.ontimeupdate = () => {
      if (audio.currentTime >= project.highlightStartSec + project.highlightDurationSec) {
        audio.pause();
        setPlayingTakeId(null);
      }
    };
    audio.onended = () => setPlayingTakeId(null);
    audioRef.current = audio;
    audio.play().catch(() => showToast('试听失败'));
    setPlayingTakeId(finalTake.id);
    showToast(
      `正在试听高潮片段 ${formatMmSs(project.highlightStartSec)} - ${formatMmSs(
        project.highlightStartSec + project.highlightDurationSec
      )}`
    );
  };

  const updateActiveTake = (updater: (t: AudioTake) => AudioTake) => {
    if (!activeTake) return;
    setTakes((prev) => prev.map((t) => (t.id === activeTake.id ? updater(t) : t)));
  };

  const handleSetFinalTake = (id: string) => {
    setTakes((prev) => prev.map((t) => ({ ...t, isFinal: t.id === id })));
    showToast('已锁定为最终定稿歌曲，可在下方选择出品方式');
  };

  const handleRemoveTake = (id: string) => {
    if (playingTakeId === id && audioRef.current) {
      audioRef.current.pause();
      setPlayingTakeId(null);
    }
    setTakes((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target) URL.revokeObjectURL(target.objectUrl);
      const next = prev.filter((t) => t.id !== id);
      if (activeTakeId === id) setActiveTakeId(next[0]?.id || null);
      if (next.length > 0 && !next.some((t) => t.isFinal)) next[0].isFinal = true;
      return next;
    });
  };

  const handleSwitchChannel = (channel: ReleaseChannel) => {
    setProject((prev) => ({ ...prev, releaseChannel: channel }));
  };

  const handleSwitchMtvMode = (mode: MtvMode) => {
    setProject((prev) => ({
      ...prev,
      mtvMode: mode,
      shots: buildMtvShots(activeRecipe, mode, prev.coreImagery, prev.title),
    }));
  };

  const handleAttachClip = (shotId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const url = URL.createObjectURL(file);
    setProject((prev) => ({
      ...prev,
      shots: prev.shots.map((s) =>
        s.id === shotId ? { ...s, clipFileName: file.name, clipObjectUrl: url } : s
      ),
    }));
    showToast(`已关联视频素材：${file.name}`);
  };

  const handleSendToPosterStudio = () => {
    const dur = finalTake ? formatMmSs(finalTake.durationSec) : '03:00';
    const song: Song = {
      id: `flow_${project.id}`,
      title: project.title.trim() || '未命名原创单曲',
      artist: project.artistName.trim() || authorName || 'DAVYLAB',
      album: `${activeRecipe.name} · 原创发行`,
      duration: dur,
      cover: '',
      lyric: extractHeroLyricLine(project.lyrics, project.moodText),
      previewUrl: finalTake?.objectUrl || null,
      bpm: TEMPO_OPTIONS.find((t) => t.id === project.tempoLevel)?.bpm || 80,
      source: 'local',
      isAiOriginal: true,
    };
    onSendToStudio(song);
  };

  const handleDownloadFullReleaseKit = () => {
    const lines = [
      `《${project.title || '未命名单曲'}》全平台宣发与海报提示词合集`,
      `出品署名：${project.artistName || authorName} · By DAVYLAB`,
      `情绪与内核：${project.spiritNote}`,
      '',
      '================ 1. 完整歌词 ================',
      project.lyrics || '（纯音乐无人声）',
      '',
      '================ 2. 推广海报生图提示词（给 Gemini / ChatGPT） ================',
      ...posterPacks.map((p) => `\n【${p.label} | ${p.ratio}】\n${p.promptForAi}\n`),
      '',
      '================ 3. 各平台发布文案 ================',
      ...videoPlatformPacks.map(
        (v) =>
          `\n【${v.label}】\n标题：${v.title}\n${v.caption}\n标签：${v.hashtags.join(' ')}\n`
      ),
    ];
    downloadTextFile(`${project.title || 'song'}-宣发与海报合集.txt`, lines.join('\n'));
    showToast('已下载完整歌词 + 4 平台海报生图词 + 5 平台文案');
  };

  const handleDownloadMtvConfig = () => {
    const safeSlug = (project.title || 'sonic-mtv')
      .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
      .slice(0, 40);
    const payload = {
      schema: 'sonic-creator-mtv-v2',
      exportedAt: new Date().toISOString(),
      brandEndorsement: 'By DAVYLAB',
      song: {
        title: project.title,
        artist: project.artistName || authorName,
        bpm: TEMPO_OPTIONS.find((t) => t.id === project.tempoLevel)?.bpm || 80,
        lyrics: project.lyrics,
        masterAudioFile: finalTake?.fileName || null,
        durationSec: finalTake?.durationSec || 180,
      },
      highlightSlice: {
        startSec: project.highlightStartSec,
        durationSec: project.highlightDurationSec,
      },
      veoShots: project.shots.map((s) => ({
        id: s.id,
        section: s.section,
        durationSec: s.durationSec,
        prompt: s.prompt,
        clipFileName: s.clipFileName || null,
      })),
      platforms: videoPlatformPacks,
    };
    downloadTextFile(
      `mtv-project-${safeSlug}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('已导出本地 MTV 合成配置，交给 studio-render 即可批量出片');
  };

  const activeTakeAvg = activeTake ? calcAverageScore(activeTake.scores) : 0;
  const activeRevisionCommand = activeTake ? buildRevisionCommand(activeTake) : '';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-24 sm:pb-10">
      {/* STEP 1: Flow-style Simple Conversational Input Box */}
      <section
        className="rounded-3xl p-5 sm:p-7 border space-y-4"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--line-strong)',
          boxShadow: 'var(--stage-shadow)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Flow 音乐创作台
            </span>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              说一句话 → 确认防跑偏 → 一键出歌 → 评审出品
            </span>
          </div>

          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border"
            style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
          >
            <span style={{ color: 'var(--ink-secondary)' }}>本月余量</span>
            <span className="font-mono font-semibold" style={{ color: 'var(--accent)' }}>
              {remainingCredits.toLocaleString()} 分
            </span>
            <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              约 {estSongsLeft} 首 · {daysLeft} 天后重置
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: 'var(--ink-primary)' }}>
            今天想做一首什么样的歌？
          </h2>
          <div
            className="rounded-2xl p-2.5 border focus-within:ring-2 transition-all"
            style={{
              backgroundColor: 'var(--bg-inset)',
              borderColor: 'var(--line-strong)',
            }}
          >
            <textarea
              rows={2}
              value={ideaInput}
              onChange={(e) => setIdeaInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleGenerateBriefFromIdea();
                }
              }}
              placeholder="用大白话描述就行，比如：写一首像下雨傍晚独自撑伞的治愈系华语女声歌；或者做一段深夜看书用的舒缓纯音乐..."
              className="w-full px-2 py-1.5 bg-transparent text-sm sm:text-base outline-none resize-none"
              style={{ color: 'var(--ink-primary)' }}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--line-subtle)' }}>
              <div className="flex flex-wrap gap-1.5">
                {MUSIC_RECIPES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleGenerateBriefFromIdea(r.sampleIdea)}
                    className="px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors"
                    style={{
                      backgroundColor: project.recipeId === r.id ? 'var(--accent-soft)' : 'var(--bg-panel)',
                      borderColor: project.recipeId === r.id ? 'var(--accent-border)' : 'var(--line-subtle)',
                      color: project.recipeId === r.id ? 'var(--accent)' : 'var(--ink-secondary)',
                    }}
                  >
                    {r.sceneTag}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleGenerateBriefFromIdea()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-ink)' }}
              >
                <Wand2 className="w-4 h-4" />
                生成创作方案
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 2: Human-Readable Confirmation Brief + Anti-Off-Topic Quality Check */}
      <section
        className="rounded-3xl p-5 sm:p-6 border space-y-5"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              1
            </span>
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--ink-primary)' }}>
                确认你的生歌需求（防文不对题质检）
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                核对下面几项，确认不跑题后，即可一键生成完整生歌指令
              </p>
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              backgroundColor: warnCount === 0 ? 'rgba(34,197,94,0.14)' : 'rgba(245,158,11,0.15)',
              color: warnCount === 0 ? '#22c55e' : '#f59e0b',
            }}
          >
            {warnCount === 0 ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            {warnCount === 0 ? '4 项质检全部通过' : `有 ${warnCount} 项建议留意`}
          </span>
        </div>

        {/* Editable Plain-language Brief */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              暂定歌名
            </label>
            <input
              type="text"
              value={project.title}
              onChange={(e) => setProject((p) => ({ ...p, title: e.target.value, briefConfirmed: false }))}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            />
          </div>

          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              演唱方式
            </label>
            <select
              value={project.vocalType}
              onChange={(e) => {
                const v = e.target.value as CreatorProject['vocalType'];
                setProject((p) => ({
                  ...p,
                  vocalType: v,
                  lyrics: v === 'instrumental' ? '' : p.lyrics || activeRecipe.sampleLyrics,
                  briefConfirmed: false,
                }));
              }}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            >
              {VOCAL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              节奏快慢
            </label>
            <select
              value={project.tempoLevel}
              onChange={(e) =>
                setProject((p) => ({
                  ...p,
                  tempoLevel: e.target.value as CreatorProject['tempoLevel'],
                  briefConfirmed: false,
                }))
              }
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            >
              {TEMPO_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}（{t.desc}）
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              曲风方向
            </label>
            <select
              value={project.recipeId}
              onChange={(e) => {
                const rec = MUSIC_RECIPES.find((r) => r.id === e.target.value) || MUSIC_RECIPES[0];
                setProject((p) => ({
                  ...p,
                  recipeId: rec.id,
                  moodText: rec.mood,
                  shots: buildMtvShots(rec, p.mtvMode, p.coreImagery, p.title),
                  briefConfirmed: false,
                }));
              }}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            >
              {MUSIC_RECIPES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              核心画面与情绪（决定歌曲氛围与海报画面）
            </label>
            <input
              type="text"
              value={project.coreImagery}
              onChange={(e) => setProject((p) => ({ ...p, coreImagery: e.target.value, briefConfirmed: false }))}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            />
          </div>
          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              这首歌想传达的精神内核（用于生成契合主题的推广海报）
            </label>
            <input
              type="text"
              value={project.spiritNote}
              onChange={(e) => setProject((p) => ({ ...p, spiritNote: e.target.value, briefConfirmed: false }))}
              className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            />
          </div>
        </div>

        {project.vocalType !== 'instrumental' && (
          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--ink-secondary)' }}>
              歌词内容（可直接微调，确认后会自动打包进全量生歌指令）
            </label>
            <textarea
              rows={5}
              value={project.lyrics}
              onChange={(e) => setProject((p) => ({ ...p, lyrics: e.target.value, briefConfirmed: false }))}
              className="w-full px-3 py-2 rounded-xl border text-xs sm:text-sm leading-relaxed outline-none"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
            />
          </div>
        )}

        {/* 4-Item Anti-Off-Topic QC Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {qualityChecks.map((item) => (
            <div
              key={item.id}
              className="rounded-xl px-3.5 py-2.5 border flex items-start gap-2.5"
              style={{
                backgroundColor: 'var(--bg-inset)',
                borderColor:
                  item.status === 'pass' ? 'var(--line-subtle)' : 'rgba(245,158,11,0.45)',
              }}
            >
              {item.status === 'pass' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#22c55e' }} />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {item.label}
                </p>
                <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--ink-muted)' }}>
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Confirm Gate & Unified One-Click Copy Command */}
        <div
          className="rounded-2xl p-4 border space-y-3"
          style={{
            backgroundColor: project.briefConfirmed ? 'var(--accent-soft)' : 'var(--bg-inset)',
            borderColor: project.briefConfirmed ? 'var(--accent-border)' : 'var(--line-strong)',
          }}
        >
          {!project.briefConfirmed ? (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  核对无误后，生成「全量生歌指令」
                </p>
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  不再分开复制曲风和歌词，系统会把所有要求整合成一段完整指令
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirmBrief}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Check className="w-4 h-4" />
                确认需求，生成全量指令
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--ink-primary)' }}>
                    <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    全量生歌指令已就绪（包含曲风、唱腔、情绪与完整歌词）
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    复制这一整段直接粘贴到 Flow Music，就能一次生成完整歌曲素材
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        allInOneSongCommand,
                        'all-in-one-song',
                        '已复制全量生歌指令！直接去 Flow Music 粘贴即可'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-ink)' }}
                  >
                    {copiedKey === 'all-in-one-song' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    一键复制全量生歌指令
                  </button>
                  <a
                    href="https://www.flowmusic.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl text-xs font-semibold border"
                    style={{
                      backgroundColor: 'var(--bg-panel)',
                      borderColor: 'var(--line-strong)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    去 Flow Music 生成 ↗
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllInOnePreview((v) => !v)}
                  className="underline underline-offset-4 cursor-pointer"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {showAllInOnePreview ? '收起指令全文' : '展开查看完整指令内容'}
                </button>
                <div className="flex items-center gap-2">
                  <span style={{ color: 'var(--ink-muted)' }}>生成完顺手记个账：</span>
                  <button
                    type="button"
                    onClick={() => handleLogSongCredits(1)}
                    className="px-2 py-0.5 rounded-md border text-[11px] cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
                  >
                    +1 首
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogSongCredits(4)}
                    className="px-2 py-0.5 rounded-md border text-[11px] cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
                  >
                    +4 首并发
                  </button>
                </div>
              </div>

              {showAllInOnePreview && (
                <pre
                  className="p-3 rounded-xl border text-xs whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto"
                  style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-secondary)' }}
                >
                  {allInOneSongCommand}
                </pre>
              )}
            </div>
          )}
        </div>
      </section>

      {/* STEP 3: Audio Review (5-Dimension Industry Quality Rating) & Revision Loop */}
      <section
        className="rounded-3xl p-5 sm:p-6 border space-y-5"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              2
            </span>
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--ink-primary)' }}>
                导入试听 · 行业 5 维品质评审与精修调整
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                把 Flow Music 下载的歌拖进来试听打分；不满意直接生成精修指令回炉调整，满意就锁定定稿
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-ink)' }}
          >
            <Upload className="w-3.5 h-3.5" />
            导入生成的音频（支持多首对比）
          </button>
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => handleImportAudio(e.target.files)}
          />
        </div>

        {takes.length === 0 ? (
          <div
            onClick={() => audioInputRef.current?.click()}
            className="rounded-2xl border border-dashed p-7 text-center cursor-pointer"
            style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--bg-inset)' }}
          >
            <Music2 className="w-8 h-8 mx-auto mb-2 opacity-65" style={{ color: 'var(--accent)' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
              点击导入从 Flow Music 下载的 MP3 / WAV 作品
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
              可一次导入多首并发版本盲听对比，用专业 5 维标准挑出最耐听的一版
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Imported Songs List */}
            <div className="lg:col-span-5 space-y-2.5">
              {takes.map((take) => {
                const avg = calcAverageScore(take.scores);
                const isSelected = activeTake?.id === take.id;
                const isPlaying = playingTakeId === take.id;
                return (
                  <div
                    key={take.id}
                    onClick={() => setActiveTakeId(take.id)}
                    className="rounded-2xl p-3 border cursor-pointer transition-all"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-inset)',
                      borderColor: isSelected ? 'var(--accent-border)' : 'var(--line-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePlay(take);
                          }}
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate" style={{ color: 'var(--ink-primary)' }}>
                            {take.fileName}
                          </p>
                          <p className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                            时长 {formatMmSs(take.durationSec)} · 综合 {avg} / 5.0
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetFinalTake(take.id);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer"
                          style={{
                            backgroundColor: take.isFinal ? 'var(--accent)' : 'var(--bg-elevated)',
                            color: take.isFinal ? 'var(--accent-ink)' : 'var(--ink-primary)',
                          }}
                        >
                          {take.isFinal ? '✓ 已定稿' : '设为定稿'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveTake(take.id);
                          }}
                          className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: 5-Dimension Industry Evaluation + Revision Command Generator */}
            {activeTake && (
              <div
                className="lg:col-span-7 rounded-2xl p-4 border space-y-4"
                style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    <span className="text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
                      音乐品质 5 维评审（当前：{activeTake.fileName}）
                    </span>
                  </div>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: activeTakeAvg >= 4.2 ? 'rgba(34,197,94,0.16)' : 'var(--accent-soft)',
                      color: activeTakeAvg >= 4.2 ? '#22c55e' : 'var(--accent)',
                    }}
                  >
                    {activeTakeAvg >= 4.5
                      ? 'S 级 · 可直接发行'
                      : activeTakeAvg >= 4.0
                      ? 'A 级 · 品质优良'
                      : activeTakeAvg >= 3.2
                      ? 'B 级 · 建议微调'
                      : '建议回炉精修'}
                  </span>
                </div>

                {/* 5 Industry Dimensions */}
                <div className="space-y-2">
                  {INDUSTRY_CRITERIA.map((c) => {
                    const val = activeTake.scores[c.key];
                    return (
                      <div key={c.key} className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <span className="font-medium" style={{ color: 'var(--ink-primary)' }}>
                            {c.label}
                          </span>
                          <span className="ml-1.5 text-[11px] hidden sm:inline" style={{ color: 'var(--ink-muted)' }}>
                            {c.hint}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() =>
                                updateActiveTake((t) => ({
                                  ...t,
                                  scores: { ...t.scores, [c.key]: num },
                                }))
                              }
                              className="w-6 h-6 rounded-md text-[11px] font-semibold cursor-pointer transition-colors"
                              style={{
                                backgroundColor: val >= num ? 'var(--accent)' : 'var(--bg-panel)',
                                color: val >= num ? 'var(--accent-ink)' : 'var(--ink-muted)',
                              }}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Revision Checkboxes & Custom Note */}
                <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--line-subtle)' }}>
                  <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--ink-primary)' }}>
                    <RefreshCw className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    对这版还不满意？勾选问题或写一句修改意见，自动生成调整指令
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_REVISION_ISSUES.map((issue) => {
                      const active = activeTake.issues.includes(issue.id);
                      return (
                        <button
                          key={issue.id}
                          type="button"
                          onClick={() =>
                            updateActiveTake((t) => ({
                              ...t,
                              issues: active
                                ? t.issues.filter((id) => id !== issue.id)
                                : [...t.issues, issue.id],
                            }))
                          }
                          className="px-2.5 py-1 rounded-full text-[11px] border cursor-pointer"
                          style={{
                            backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-panel)',
                            borderColor: active ? 'var(--accent-border)' : 'var(--line-subtle)',
                            color: active ? 'var(--accent)' : 'var(--ink-secondary)',
                          }}
                        >
                          {active ? '✓ ' : '+ '}
                          {issue.label}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={activeTake.customRevisionNote}
                    onChange={(e) =>
                      updateActiveTake((t) => ({ ...t, customRevisionNote: e.target.value }))
                    }
                    placeholder="补充一句想调整的地方，比如：副歌人声再温柔一点，最后 10 秒留纯钢琴..."
                    className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        activeRevisionCommand,
                        'revision-cmd',
                        '已复制精修调整指令！粘贴回 Flow Music 对话框即可继续修改'
                      )
                    }
                    className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--ink-primary)' }}
                  >
                    {copiedKey === 'revision-cmd' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    一键复制精修调整指令（回 Flow Music 修改这首歌）
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* STEP 4: Explicit Dual-Channel Split (Audio-Only vs MTV) */}
      <section
        className="rounded-3xl p-5 sm:p-6 border space-y-5"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)' }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            3
          </span>
          <div>
            <h3 className="text-base font-bold" style={{ color: 'var(--ink-primary)' }}>
              选择出品方式（双通道自由切换）
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              日常作品选通道 A 轻快直出；重点主打曲再选通道 B 制作完整 MTV
            </p>
          </div>
        </div>

        {/* Two Large Unmistakable Channel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => handleSwitchChannel('audio-only')}
            className="text-left p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-1.5"
            style={{
              backgroundColor:
                project.releaseChannel === 'audio-only' ? 'var(--accent-soft)' : 'var(--bg-inset)',
              borderColor:
                project.releaseChannel === 'audio-only' ? 'var(--accent)' : 'var(--line-subtle)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                <Disc3 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                通道 A · 单独出品音乐作品
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                style={{ backgroundColor: 'var(--bg-panel)', color: 'var(--accent)' }}
              >
                0 视频积分 · 推荐日常
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              不需要制作 MTV。直接切高潮片段、送入制片室出黑胶封面与唱片墙，并生成微信小绿书/小红书/抖音/Ins 推广海报指令。
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchChannel('mtv')}
            className="text-left p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-1.5"
            style={{
              backgroundColor:
                project.releaseChannel === 'mtv' ? 'var(--accent-soft)' : 'var(--bg-inset)',
              borderColor:
                project.releaseChannel === 'mtv' ? 'var(--accent)' : 'var(--line-subtle)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
                <Film className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                通道 B · 制作音乐 MTV 视频
              </span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                style={{ backgroundColor: 'var(--bg-panel)', color: 'var(--ink-secondary)' }}
              >
                配合 Flow 视频 · 主打单曲
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              一键生成 Flow 视频画面指令，支持省积分单镜头循环或多镜头剧情，导出 YouTube 16:9 与抖音/TikTok/视频号 9:16 成片。
            </p>
          </button>
        </div>

        {/* Channel A Body: Pure Music Release */}
        {project.releaseChannel === 'audio-only' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Highlight Slicer */}
            <div
              className="rounded-2xl p-4 border space-y-3"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--ink-primary)' }}>
                  <Scissors className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  选取最抓耳的高潮片段（用于短视频配乐/试听）
                </span>
                <span className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>
                  {formatMmSs(project.highlightStartSec)} –{' '}
                  {formatMmSs(project.highlightStartSec + project.highlightDurationSec)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] mb-1" style={{ color: 'var(--ink-muted)' }}>
                    起点：{project.highlightStartSec} 秒
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(120, (finalTake?.durationSec || 180) - 15)}
                    value={project.highlightStartSec}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, highlightStartSec: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] mb-1" style={{ color: 'var(--ink-muted)' }}>
                    时长：{project.highlightDurationSec} 秒
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={60}
                    step={5}
                    value={project.highlightDurationSec}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, highlightDurationSec: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handlePlayHighlight}
                className="w-full py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
              >
                <Play className="w-3.5 h-3.5" />
                试听这段高潮
              </button>
            </div>

            {/* Direct Release Actions */}
            <div
              className="rounded-2xl p-4 border flex flex-col justify-between space-y-3"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
            >
              <div>
                <p className="text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
                  快速包装与上架
                </p>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  将这首原创单曲直接送入「01 制片室」，套用黑胶/磁带/拍立得模板生成单曲封面或轻量动效短视频，并上架你的社交唱片墙。
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSendToPosterStudio}
                  className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-ink)' }}
                >
                  送入制片室出唱片图
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadFullReleaseKit}
                  className="py-2.5 px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  下载宣发合集
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Channel B Body: MTV Creation */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchMtvMode('loop-ambient')}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: project.mtvMode === 'loop-ambient' ? 'var(--accent-soft)' : 'var(--bg-inset)',
                    borderColor: project.mtvMode === 'loop-ambient' ? 'var(--accent-border)' : 'var(--line-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  省积分循环模式（1 段视频铺满全曲）
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMtvMode('multi-scene')}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: project.mtvMode === 'multi-scene' ? 'var(--accent-soft)' : 'var(--bg-inset)',
                    borderColor: project.mtvMode === 'multi-scene' ? 'var(--accent-border)' : 'var(--line-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  多镜头剧情模式（4 段连续画面）
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(allInOneMtvCommand, 'all-mtv-cmd', '已一键复制全量 Flow 视频画面指令')
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  {copiedKey === 'all-mtv-cmd' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  一键复制全量视频指令
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMtvConfig}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-strong)', color: 'var(--ink-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  导出本地合成包
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {project.shots.map((shot) => (
                <div
                  key={shot.id}
                  className="rounded-xl p-3.5 border space-y-2"
                  style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      {shot.section}
                    </span>
                    <label
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
                    >
                      <Video className="w-3 h-3" />
                      {shot.clipFileName ? `已关联：${shot.clipFileName}` : '关联视频片段'}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => handleAttachClip(shot.id, e.target.files)}
                      />
                    </label>
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {shot.prompt}
                  </p>
                </div>
              ))}
            </div>

            {/* Video Platform Copy Quick Switcher */}
            <div
              className="rounded-2xl p-4 border space-y-3"
              style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {videoPlatformPacks.map((v) => {
                    const active = v.platform === activeVideoPack.platform;
                    return (
                      <button
                        key={v.platform}
                        type="button"
                        onClick={() => setProject((p) => ({ ...p, activeVideoPlatform: v.platform }))}
                        className="px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent)' : 'var(--bg-panel)',
                          color: active ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                        }}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${activeVideoPack.title}\n\n${activeVideoPack.caption}\n\n${activeVideoPack.hashtags.join(' ')}`,
                      `vcopy-${activeVideoPack.platform}`,
                      `已复制 ${activeVideoPack.label} 发布文案`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Copy className="w-3.5 h-3.5" />
                  复制发布文案
                </button>
              </div>
              <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {activeVideoPack.title}
              </p>
              <p className="text-xs whitespace-pre-wrap" style={{ color: 'var(--ink-secondary)' }}>
                {activeVideoPack.caption}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* STEP 5: AI Music Promo Poster Prompt Center (For Gemini / ChatGPT) */}
      <section
        className="rounded-3xl p-5 sm:p-6 border space-y-4"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--line-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              4
            </span>
            <div>
              <h3 className="text-base font-bold flex items-center gap-1.5" style={{ color: 'var(--ink-primary)' }}>
                <ImageIcon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                音乐推广海报提示词（直接发给 Gemini / ChatGPT 生图）
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                紧扣这首歌的主题与精神内核，按微信小绿书、小红书、抖音、Instagram 专属构图一键生成生图指令
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadFullReleaseKit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
            style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)', color: 'var(--ink-primary)' }}
          >
            <Download className="w-3.5 h-3.5" />
            打包下载全部海报词与文案
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {posterPacks.map((pack) => {
            const active = pack.platform === activePosterPack.platform;
            return (
              <button
                key={pack.platform}
                type="button"
                onClick={() => setProject((p) => ({ ...p, activePosterPlatform: pack.platform }))}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-inset)',
                  borderColor: active ? 'var(--accent)' : 'var(--line-subtle)',
                  color: active ? 'var(--accent-ink)' : 'var(--ink-secondary)',
                }}
              >
                {pack.label}
              </button>
            );
          })}
        </div>

        <div
          className="rounded-2xl p-4 border space-y-3"
          style={{ backgroundColor: 'var(--bg-inset)', borderColor: 'var(--line-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
                {activePosterPack.label}
              </span>
              <span className="ml-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
                {activePosterPack.usageTip}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  activePosterPack.promptForAi,
                  `poster-${activePosterPack.platform}`,
                  `已复制 ${activePosterPack.label} 生图提示词，直接发给 Gemini 或 ChatGPT 即可出图`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--btn-primary-bg)', color: 'var(--btn-primary-ink)' }}
            >
              {copiedKey === `poster-${activePosterPack.platform}` ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              一键复制给 Gemini / ChatGPT 生图
            </button>
          </div>

          <pre
            className="p-3.5 rounded-xl border text-xs whitespace-pre-wrap leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderColor: 'var(--line-subtle)',
              color: 'var(--ink-primary)',
            }}
          >
            {activePosterPack.promptForAi}
          </pre>
        </div>
      </section>
    </div>
  );
};
