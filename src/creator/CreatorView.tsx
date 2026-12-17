import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Disc3,
  Film,
  Headphones,
  Layers,
  Plus,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { Song } from '../types';
import {
  callCreatorAi,
  getAiEngineLabel,
  type AiPlanResult,
  type AiPosterResult,
  type AiReviseResult,
} from './aiClient';
import {
  buildAllInOneFlowMusicCommand,
  buildAllInOneFlowVideoPackage,
  buildMtvShots,
  buildPosterPromptsForAi,
  buildVideoPlatformPacks,
  buildVisualBible,
  calcAverageScore,
  formatArtistProducerCredit,
  formatComplianceStamp,
  MUSIC_RECIPES,
  parseIdeaIntoProject,
  runBriefQualityChecks,
} from './presets';
import {
  createDefaultProject,
  loadAiSettings,
  saveAiSettings,
} from './storage';
import { StageFlowSelectView } from './StageFlowSelectView';
import { StagePlanView } from './StagePlanView';
import { StageReleaseView } from './StageReleaseView';
import { StageVisualMvView } from './StageVisualMvView';
import type {
  AlbumProject,
  AlbumTrackSlot,
  AudioTake,
  CreatorAiSettings,
  CreatorProject,
  FlowCreditLedger,
  IndustryScore,
  ProjectHistoryRecord,
  SavedMusicWork,
  VeoQualityMode,
  VirtualArtist,
  WorkbenchStage,
} from './types';

interface CreatorViewProps {
  authorName: string;
  artists: VirtualArtist[];
  ledger: FlowCreditLedger;
  onUpdateLedger: (next: FlowCreditLedger) => void;
  project: CreatorProject;
  projectHistory: ProjectHistoryRecord[];
  onLoadHistoryProject: (record: ProjectHistoryRecord) => void;
  onChangeProject: (next: CreatorProject) => void;
  activeStage: WorkbenchStage;
  onChangeStage: (stage: WorkbenchStage) => void;
  albums: AlbumProject[];
  onSwitchAlbumTrack: (album: AlbumProject, track: AlbumTrackSlot) => void;
  onArchiveWork: (work: SavedMusicWork) => void;
  onSyncSongToStudio: (originalSong: Song, targetProductionMode?: 'poster' | 'promo' | 'lyric-mv') => void;
  embeddedPosterStudio?: React.ReactNode;
  inboxStatus: { loading: boolean; dirPath: string; count: number; error: string | null };
  inboxTakes: AudioTake[];
  onSyncInbox: (silent?: boolean) => void;
  onAddManualTakes: (files: FileList | null) => void;
  onUpdateTakes: React.Dispatch<React.SetStateAction<AudioTake[]>>;
  showToast: (msg: string) => void;
}

const DEFAULT_SCORES: IndustryScore = {
  hook: 0,
  lyricFit: 0,
  arrangement: 0,
  vocalTexture: 0,
  cleanMix: 0,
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
  URL.revokeObjectURL(url);
}

const STAGE_TABS: {
  id: WorkbenchStage;
  num: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'plan', num: '01', label: '策划作词', icon: Sparkles },
  { id: 'flow', num: '02', label: 'Flow 选曲', icon: Headphones },
  { id: 'poster', num: '03', label: '动态海报', icon: SlidersHorizontal },
  { id: 'mv', num: '04', label: '宣传片 / MV', icon: Film },
  { id: 'release', num: '05', label: '一键宣发', icon: Share2 },
];

export const CreatorView: React.FC<CreatorViewProps> = ({
  authorName,
  artists,
  ledger,
  onUpdateLedger,
  project,
  projectHistory,
  onLoadHistoryProject,
  onChangeProject,
  activeStage,
  onChangeStage,
  albums,
  onSwitchAlbumTrack,
  onArchiveWork,
  onSyncSongToStudio,
  embeddedPosterStudio,
  inboxStatus,
  inboxTakes,
  onSyncInbox,
  onAddManualTakes,
  onUpdateTakes,
  showToast,
}) => {
  const [ideaInput, setIdeaInput] = useState<string>(project.userIdea);
  const [activeTakeId, setActiveTakeId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const [aiSettings, setAiSettings] = useState<CreatorAiSettings>(() => loadAiSettings());
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [aiPlanning, setAiPlanning] = useState(false);
  const [aiRevising, setAiRevising] = useState(false);
  const [aiPosterRefining, setAiPosterRefining] = useState(false);
  const [aiRevisionOutput, setAiRevisionOutput] = useState<{
    diagnosisZh: string;
    revisionCommand: string;
    engineLabel: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIdeaInput(project.userIdea || '');
  }, [project.id]);

  useEffect(() => {
    if (!activeTakeId && inboxTakes.length > 0) {
      setActiveTakeId(inboxTakes[0].id);
    }
  }, [inboxTakes, activeTakeId]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const linkedAlbum = useMemo(
    () => (project.albumId ? albums.find((a) => a.id === project.albumId) || null : null),
    [albums, project.albumId]
  );

  const boundArtist = useMemo(
    () => (project.artistId ? artists.find((a) => a.id === project.artistId) || null : null),
    [artists, project.artistId]
  );

  const activeRecipe = useMemo(
    () => MUSIC_RECIPES.find((r) => r.id === project.recipeId) || MUSIC_RECIPES[0],
    [project.recipeId]
  );

  const qualityChecks = useMemo(() => runBriefQualityChecks(project), [project]);
  const warnCount = useMemo(
    () => qualityChecks.filter((q) => q.status === 'warn').length,
    [qualityChecks]
  );
  const allInOneSongCommand = useMemo(
    () => buildAllInOneFlowMusicCommand(project, boundArtist),
    [project, boundArtist]
  );
  const posterPacks = useMemo(() => buildPosterPromptsForAi(project), [project]);
  const videoPlatformPacks = useMemo(() => buildVideoPlatformPacks(project), [project]);

  const activePosterPack = useMemo(
    () => posterPacks.find((p) => p.platform === project.activePosterPlatform) || posterPacks[0],
    [posterPacks, project.activePosterPlatform]
  );
  const activeVideoPack = useMemo(
    () =>
      videoPlatformPacks.find((v) => v.platform === project.activeVideoPlatform) ||
      videoPlatformPacks[0],
    [videoPlatformPacks, project.activeVideoPlatform]
  );

  const activeTake = useMemo(
    () => inboxTakes.find((t) => t.id === activeTakeId) || inboxTakes[0] || null,
    [inboxTakes, activeTakeId]
  );
  const finalTake = useMemo(
    () => inboxTakes.find((t) => t.isFinal) || activeTake || null,
    [inboxTakes, activeTake]
  );

  const updateProject = useCallback(
    (patch: Partial<CreatorProject>) => {
      onChangeProject({ ...project, ...patch, updatedAt: Date.now() });
    },
    [project, onChangeProject]
  );

  const handleCopyText = async (text: string, msg = '已复制到剪贴板') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      showToast('浏览器限制自动复制，请手动全选复制');
    }
  };

  const handleLogCredits = (
    kind: 'song' | 'section-refine' | 'stem' | 'veo-draft' | 'veo-master',
    credits: number,
    label: string
  ) => {
    const dailyRemain = Math.max(0, (ledger.dailyBonusLimit ?? 50) - (ledger.dailyBonusUsed ?? 0));
    const fromDaily = Math.min(dailyRemain, credits);
    const fromMonthly = Math.max(0, credits - fromDaily);

    const next: FlowCreditLedger = {
      ...ledger,
      dailyBonusUsed: (ledger.dailyBonusUsed ?? 0) + fromDaily,
      usedCredits: Math.min(ledger.monthlyLimit, ledger.usedCredits + fromMonthly),
      songsGenerated: ledger.songsGenerated + (kind === 'song' ? 1 : 0),
      videoCreditsUsed:
        (ledger.videoCreditsUsed ?? 0) +
        (kind === 'veo-draft' || kind === 'veo-master' ? credits : 0),
      recentLogs: [
        { id: `log_${Date.now()}`, kind, label, credits, createdAt: Date.now() },
        ...(ledger.recentLogs || []),
      ].slice(0, 25),
    };
    onUpdateLedger(next);
    showToast(`已记录 -${credits} 积分（${label}）`);
  };

  const handleGenerateBrief = async (customText?: string) => {
    const text = (customText ?? ideaInput).trim();
    if (!text) {
      showToast('请先输入你的音乐灵感或主题');
      return;
    }

    const baseDraft = parseIdeaIntoProject(text, project);
    const localUpdated: CreatorProject = {
      ...project,
      ...baseDraft,
      userIdea: text,
      aiEnglishStylePrompt: undefined,
      aiEngineUsed: '本地规则引擎（0 Token）',
      aiQcSummary: null,
      aiCustomPosters: undefined,
      updatedAt: Date.now(),
    };
    localUpdated.visualBible = buildVisualBible(localUpdated);

    if (aiSettings.provider === 'local') {
      onChangeProject(localUpdated);
      showToast('已通过本地引擎生成企划、歌词与视觉母版');
      return;
    }

    setAiPlanning(true);
    try {
      const res = await callCreatorAi<AiPlanResult>('plan', aiSettings, {
        userIdea: text,
        artistName: formatArtistProducerCredit(boundArtist, project.artistName || authorName),
        referenceSourceNote: project.referenceSourceNote || '',
        songLengthMode: localUpdated.songLengthMode || 'full',
      });
      if (!res.ok) {
        onChangeProject(localUpdated);
        showToast(`${res.error}，已自动回退本地引擎`);
        return;
      }

      const d = res.data;
      const mergedRecipe =
        MUSIC_RECIPES.find((r) => r.id === d.recipeId) ||
        MUSIC_RECIPES.find((r) => r.id === localUpdated.recipeId) ||
        MUSIC_RECIPES[0];

      const finalNext: CreatorProject = {
        ...localUpdated,
        title: d.title?.trim() || localUpdated.title,
        recipeId: mergedRecipe.id,
        vocalType: d.vocalType || localUpdated.vocalType,
        tempoLevel: d.tempoLevel || localUpdated.tempoLevel,
        moodText: d.moodText?.trim() || localUpdated.moodText,
        coreImagery: d.coreImagery?.trim() || localUpdated.coreImagery,
        spiritNote: d.spiritNote?.trim() || localUpdated.spiritNote,
        lyrics:
          (d.vocalType || localUpdated.vocalType) === 'instrumental'
            ? ''
            : d.lyrics?.trim() || localUpdated.lyrics,
        aiEnglishStylePrompt: d.englishStylePrompt?.trim() || undefined,
        aiEngineUsed: res.engineLabel,
        aiQcSummary: d.qcReview
          ? {
              passed: d.qcReview.passed !== false,
              summary: d.qcReview.summary || 'AI 制作人复核通过',
              suggestions: Array.isArray(d.qcReview.suggestions) ? d.qcReview.suggestions : [],
              engineLabel: res.engineLabel,
            }
          : null,
        shots: buildMtvShots(
          mergedRecipe,
          project.mtvMode,
          d.coreImagery?.trim() || localUpdated.coreImagery,
          d.title?.trim() || localUpdated.title
        ),
        updatedAt: Date.now(),
      };
      finalNext.visualBible = buildVisualBible(finalNext);
      onChangeProject(finalNext);
      showToast(`已由 ${res.engineLabel} 完成词曲与视觉全案精修`);
    } finally {
      setAiPlanning(false);
    }
  };

  const handleTogglePlayTake = (take: AudioTake) => {
    if (playingId === take.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(take.objectUrl);
    audioRef.current = audio;
    audio.onended = () => setPlayingId(null);
    void audio.play().catch(() => showToast('音频播放失败，请确认格式有效'));
    setPlayingId(take.id);
    setActiveTakeId(take.id);
  };

  const handleUpdateTakeScore = (takeId: string, key: keyof IndustryScore, val: number) => {
    onUpdateTakes((prev) =>
      prev.map((t) =>
        t.id === takeId ? { ...t, scores: { ...DEFAULT_SCORES, ...t.scores, [key]: val } } : t
      )
    );
  };

  const handleToggleTakeIssue = (takeId: string, issueId: string) => {
    onUpdateTakes((prev) =>
      prev.map((t) => {
        if (t.id !== takeId) return t;
        const exists = t.issues.includes(issueId);
        return {
          ...t,
          issues: exists ? t.issues.filter((i) => i !== issueId) : [...t.issues, issueId],
        };
      })
    );
  };

  const handleUpdateTakeNote = (takeId: string, note: string) => {
    onUpdateTakes((prev) =>
      prev.map((t) => (t.id === takeId ? { ...t, customRevisionNote: note } : t))
    );
  };

  const handleSetFinalTake = (takeId: string) => {
    onUpdateTakes((prev) => prev.map((t) => ({ ...t, isFinal: t.id === takeId })));
    updateProject({ workflowStatus: 'reviewing' });
    showToast('已锁定该 Take 为定稿母带');
  };

  const handleAiRevise = async () => {
    if (!activeTake) return;
    if (aiSettings.provider === 'local') {
      showToast('当前为本地引擎，已实时编译下方标准返修指令');
      return;
    }
    setAiRevising(true);
    try {
      const res = await callCreatorAi<AiReviseResult>('revise', aiSettings, {
        title: project.title,
        recipe: activeRecipe.name,
        scores: activeTake.scores,
        issues: activeTake.issues,
        customRevisionNote: activeTake.customRevisionNote,
      });
      if (!res.ok) {
        showToast(res.error);
        return;
      }
      setAiRevisionOutput({
        diagnosisZh: res.data.diagnosisZh || '已生成定向精修方案',
        revisionCommand: res.data.revisionCommand || '',
        engineLabel: res.engineLabel,
      });
      showToast(`已由 ${res.engineLabel} 生成定向返修指令`);
    } finally {
      setAiRevising(false);
    }
  };

  const handleAiRefinePosters = async () => {
    if (aiSettings.provider === 'local') {
      showToast('当前为本地引擎，如需 AI 深度定制请在右上角切换 Gemini/DeepSeek');
      return;
    }
    setAiPosterRefining(true);
    try {
      const res = await callCreatorAi<AiPosterResult>('poster', aiSettings, {
        title: project.title,
        fullCredit: formatArtistProducerCredit(boundArtist, project.artistName),
        mood: project.moodText,
        coreImagery: project.coreImagery,
        spiritNote: project.spiritNote,
        lyrics: project.lyrics.slice(0, 320),
      });
      if (!res.ok || !Array.isArray(res.data.posters)) {
        showToast(res.ok ? '未返回有效海报提示词' : res.error);
        return;
      }
      const mapped = { ...(project.aiCustomPosters || {}) };
      for (const item of res.data.posters) {
        if (item.platform && item.promptForAi) {
          mapped[item.platform] = item.promptForAi;
        }
      }
      updateProject({ aiCustomPosters: mapped });
      showToast(`已由 ${res.engineLabel} 完成 4 平台宣发大片生图词定制`);
    } finally {
      setAiPosterRefining(false);
    }
  };

  const buildOriginalSongPayload = (): Song => {
    const heroLine =
      project.lyrics
        .split('\n')
        .map((l) => l.trim())
        .find((l) => l && !l.startsWith('[')) || project.spiritNote;
    return {
      id: `orig_${project.id}`,
      title: project.title || '未命名原创单曲',
      artist: formatArtistProducerCredit(boundArtist, project.artistName || authorName),
      album: linkedAlbum ? linkedAlbum.title : 'DAVYLAB Original Single',
      duration: finalTake?.durationSec
        ? `${String(Math.floor(finalTake.durationSec / 60)).padStart(2, '0')}:${String(
            finalTake.durationSec % 60
          ).padStart(2, '0')}`
        : '03:15',
      cover:
        boundArtist?.avatarDataUrl ||
        'https://images.unsplash.com/photo-1614613534508-65cbf2c3a464?auto=format&fit=crop&w=800&q=80',
      lyric: heroLine || project.title,
      previewUrl: finalTake?.objectUrl || null,
      bpm: activeRecipe.bpm,
      source: 'local',
      isAiOriginal: true,
    };
  };

  const handleArchiveToVault = () => {
    const work: SavedMusicWork = {
      id: `work_${project.id}_${Date.now()}`,
      title: project.title || '未命名原创单曲',
      customArtist: boundArtist?.stageName || project.artistName || authorName,
      fullCredit: formatArtistProducerCredit(boundArtist, project.artistName || authorName),
      recipeName: project.customGenreLabel || activeRecipe.name,
      releaseChannel: project.releaseChannel,
      avgScore: finalTake ? calcAverageScore(finalTake.scores) : 0,
      audioFileName: finalTake?.fileName || null,
      audioUrl: finalTake?.objectUrl || null,
      projectSnapshot: { ...project },
      savedAt: Date.now(),
    };
    onArchiveWork(work);
  };

  const handleOpenVisualStage = (stage: 'poster' | 'mv', studioMode?: 'poster' | 'promo' | 'lyric-mv') => {
    onSyncSongToStudio(buildOriginalSongPayload(), studioMode || 'poster');
    onChangeStage(stage);
  };

  const handleExportStudioRenderJson = () => {
    const payload = {
      schemaVersion: 'sonic-super-mv-v2',
      exportedAt: new Date().toISOString(),
      title: project.title,
      credit: formatArtistProducerCredit(boundArtist, project.artistName),
      artistLockCode: boundArtist?.consistencyCode || null,
      albumTitle: linkedAlbum?.title || null,
      audioFileName: finalTake?.fileName || null,
      highlightStartSec: project.highlightStartSec,
      highlightDurationSec: project.highlightDurationSec,
      mvTier: project.mvTier || 'promo-teaser',
      veoQuality: project.veoQuality || '720p-master',
      visualBible: project.visualBible || buildVisualBible(project, boundArtist),
      shots: project.shots.map((s) => ({
        id: s.id,
        section: s.section,
        durationSec: s.durationSec,
        beatAnchor: s.beatAnchor,
        cameraMove: s.cameraMove,
        sceneBuilderCue: s.sceneBuilderCue,
        prompt: s.prompt,
        clipFileName: s.clipFileName || null,
      })),
    };
    downloadTextFile(
      `${(project.title || 'sonic-project').replace(/[\\/:*?"<>|]/g, '_')}_studio_render.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('已导出 studio-render 1080p MV 工程包 JSON');
  };

  const handleDownloadReleaseKit = () => {
    const md = [
      `# ${project.title || '未命名单曲'} — 全平台发行与制作档案`,
      `- 权属与合规标识：${formatComplianceStamp(boundArtist, project.artistName)}`,
      `- 锁定艺人编码：${boundArtist ? `${boundArtist.stageName} (${boundArtist.consistencyCode})` : '未绑定'}`,
      `- 所属专辑：${linkedAlbum ? linkedAlbum.title : '独立单曲'}`,
      `- 风格配方：${activeRecipe.name} (${activeRecipe.bpm} BPM)`,
      `- 精神内核：${project.spiritNote}`,
      `- 分轨归档：${(project.stemsExported || []).join(' / ') || '未标记'}`,
      '',
      '## 1. Flow Music (Lyria) 作曲指令',
      '```text',
      allInOneSongCommand,
      '```',
      '',
      '## 2. Flow Video (Veo) Visual Bible & 分镜指令',
      '```text',
      buildAllInOneFlowVideoPackage(
        project,
        project.mvTier || 'promo-teaser',
        project.veoQuality || '720p-master'
      ),
      '```',
      '',
      '## 3. 各平台宣发视觉与文案',
      ...videoPlatformPacks.map(
        (v) => `### ${v.label}\n- 标题：${v.title}\n- 正文：\n${v.caption}\n- 标签：${v.hashtags.join(' ')}`
      ),
    ].join('\n\n');
    downloadTextFile(
      `${(project.title || 'sonic-release').replace(/[\\/:*?"<>|]/g, '_')}_release_kit.md`,
      md,
      'text/markdown;charset=utf-8'
    );
    showToast('全套发行档案 (.md) 已下载');
  };

  const remainingMonthly = Math.max(0, ledger.monthlyLimit - ledger.usedCredits);

  return (
    <div className="space-y-5">
      {/* Top Workbench Header & 5-Stage Horizontal Pipeline Bar */}
      <header className="hi-fi-panel rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Disc3 className="w-4 h-4 text-[var(--accent)]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
                  02 · MUSIC WORKBENCH
                </span>
                {linkedAlbum && (
                  <span className="font-tech text-[10px] px-2 py-0.5 rounded bg-[var(--bg-inset)] border border-[var(--line-subtle)] text-[var(--ink-secondary)] inline-flex items-center gap-1">
                    <Layers className="w-2.5 h-2.5 text-[var(--accent)]" />
                    {linkedAlbum.title}
                  </span>
                )}
              </div>
              <h1 className="font-editorial text-lg sm:text-xl font-semibold text-[var(--ink-primary)] truncate">
                《{project.title || '未命名工程'}》
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-tech text-[11px] px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]">
              PLUS 余 <strong className="text-[var(--accent)]">{remainingMonthly.toLocaleString()}</strong> / 10,000
            </span>
            <button
              type="button"
              onClick={() => setHistoryDrawerOpen((p) => !p)}
              className="tactile-key inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)]"
              title="按时间查看和切换歌曲策划历史档案"
            >
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>历史档案 ({projectHistory.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const fresh = createDefaultProject();
                fresh.artistName = project.artistName || authorName;
                onChangeProject(fresh);
                onChangeStage('plan');
                showToast('已创建全新空白单曲工程');
              }}
              className="tactile-key inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)]"
            >
              <Plus className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>新单曲</span>
            </button>
            <button
              type="button"
              onClick={() => setAiSettingsOpen((p) => !p)}
              className="tactile-key inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <Settings className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="hidden sm:inline">{getAiEngineLabel(aiSettings)}</span>
            </button>
          </div>
        </div>

        {/* Inline Quick History Archive Switcher */}
        {historyDrawerOpen && (
          <div className="p-3.5 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--ink-primary)]">
                最近歌曲策划历史档案（按最后编辑时间倒序，点击 1 秒恢复现场）
              </span>
              <button
                type="button"
                onClick={() => setHistoryDrawerOpen(false)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto custom-scroll">
              {projectHistory.slice(0, 12).map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    onLoadHistoryProject(rec);
                    setHistoryDrawerOpen(false);
                  }}
                  className={`p-2.5 rounded-lg border text-left transition ${
                    rec.id === project.id
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                      《{rec.title}》
                    </span>
                    <span className="font-tech text-[9px] text-[var(--accent)] shrink-0">
                      {rec.category === 'album-track'
                        ? '专辑曲'
                        : rec.category === 'dna-remix'
                          ? '基因拆解'
                          : rec.category === 'instrumental'
                            ? '纯音乐'
                            : '单曲'}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)] truncate mt-0.5">
                    {rec.artistName} · {rec.genreLabel} ·{' '}
                    {new Date(rec.updatedAt).toLocaleString('zh-CN', {
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Inline AI Engine Settings Drawer */}
        {aiSettingsOpen && (
          <div className="p-4 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--ink-primary)]">
                AI 制作人引擎配置（趋势分析 / 策划作词 / 返修诊断 / 海报定制共用）
              </span>
              <button
                type="button"
                onClick={() => setAiSettingsOpen(false)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] text-[var(--ink-secondary)]">推理引擎</span>
                <select
                  value={aiSettings.provider}
                  onChange={(e) =>
                    setAiSettings((prev) => ({
                      ...prev,
                      provider: e.target.value as CreatorAiSettings['provider'],
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-xs text-[var(--ink-primary)]"
                >
                  <option value="deepseek">DeepSeek AI</option>
                  <option value="gemini">Google Gemini</option>
                  <option value="local">本地零 Token 引擎</option>
                </select>
              </label>

              {aiSettings.provider === 'deepseek' && (
                <>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ink-secondary)]">DeepSeek API Key</span>
                    <input
                      type="password"
                      value={aiSettings.deepseekApiKey}
                      onChange={(e) =>
                        setAiSettings((prev) => ({ ...prev, deepseekApiKey: e.target.value }))
                      }
                      placeholder="sk-..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-xs text-[var(--ink-primary)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ink-secondary)]">模型</span>
                    <input
                      type="text"
                      value={aiSettings.deepseekModel}
                      onChange={(e) =>
                        setAiSettings((prev) => ({ ...prev, deepseekModel: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] font-tech text-xs text-[var(--ink-primary)]"
                    />
                  </label>
                </>
              )}

              {aiSettings.provider === 'gemini' && (
                <>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      Gemini API Key（留空则优先使用后端 Secret）
                    </span>
                    <input
                      type="password"
                      value={aiSettings.geminiApiKey}
                      onChange={(e) =>
                        setAiSettings((prev) => ({ ...prev, geminiApiKey: e.target.value }))
                      }
                      placeholder="AIza..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-xs text-[var(--ink-primary)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ink-secondary)]">模型</span>
                    <input
                      type="text"
                      value={aiSettings.geminiModel}
                      onChange={(e) =>
                        setAiSettings((prev) => ({ ...prev, geminiModel: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] font-tech text-xs text-[var(--ink-primary)]"
                    />
                  </label>
                </>
              )}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  saveAiSettings(aiSettings);
                  setAiSettingsOpen(false);
                  showToast('AI 引擎配置已保存');
                }}
                className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] font-semibold"
              >
                保存配置
              </button>
            </div>
          </div>
        )}

        {/* Horizontal 5-Stage DAW Pipeline Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-2 border-t border-[var(--line-subtle)]">
          {STAGE_TABS.map((st) => {
            const Icon = st.icon;
            const active = activeStage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  if (st.id === 'poster') {
                    handleOpenVisualStage('poster', 'poster');
                  } else {
                    onChangeStage(st.id);
                  }
                }}
                className={`tactile-key px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--line-strong)]'
                }`}
              >
                <span
                  className={`font-tech text-[10px] font-bold ${
                    active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {st.num}
                </span>
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                  }`}
                />
                <span className="text-xs font-medium truncate">{st.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Active Stage Workspace */}
      {activeStage === 'plan' && (
        <StagePlanView
          project={project}
          artists={artists}
          boundArtist={boundArtist}
          onSelectArtist={(artistId) => {
            const target = artists.find((a) => a.id === artistId) || null;
            const nextPatch: Partial<CreatorProject> = {
              artistId: target?.id,
              artistName: target?.stageName || project.artistName,
              vocalType:
                target?.gender === 'male'
                  ? 'male'
                  : target?.gender === 'female'
                    ? 'female'
                    : project.vocalType,
              visualBible: buildVisualBible(project, target),
            };
            updateProject(nextPatch);
            if (target) {
              showToast(`已锁定固定数字人主唱《${target.stageName}》（角色+声纹双锁）`);
            }
          }}
          ideaInput={ideaInput}
          onIdeaInputChange={setIdeaInput}
          onUpdateProject={updateProject}
          onGenerateBrief={handleGenerateBrief}
          aiPlanning={aiPlanning}
          aiEngineLabel={getAiEngineLabel(aiSettings)}
          qualityChecks={qualityChecks}
          warnCount={warnCount}
          linkedAlbum={linkedAlbum}
          onSwitchAlbumTrack={onSwitchAlbumTrack}
          onNextStage={() => onChangeStage('flow')}
        />
      )}

      {activeStage === 'flow' && (
        <StageFlowSelectView
          project={project}
          boundArtist={boundArtist}
          onUpdateProject={updateProject}
          allInOneSongCommand={allInOneSongCommand}
          takes={inboxTakes}
          activeTake={activeTake}
          playingId={playingId}
          inboxStatus={inboxStatus}
          onSyncInbox={onSyncInbox}
          onUploadLocalAudio={onAddManualTakes}
          onSelectTake={setActiveTakeId}
          onTogglePlayTake={handleTogglePlayTake}
          onUpdateTakeScore={handleUpdateTakeScore}
          onToggleTakeIssue={handleToggleTakeIssue}
          onUpdateTakeNote={handleUpdateTakeNote}
          onSetFinalTake={handleSetFinalTake}
          onLogCredits={(kind, credits, label) => handleLogCredits(kind, credits, label)}
          onAiRevise={handleAiRevise}
          aiRevising={aiRevising}
          aiRevisionOutput={aiRevisionOutput}
          onSaveWorkToVault={handleArchiveToVault}
          onNextToPoster={() => handleOpenVisualStage('poster', 'poster')}
          onCopyText={handleCopyText}
        />
      )}

      {activeStage === 'poster' && (
        <div className="space-y-4">
          <div className="hi-fi-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              Stage 03 · 动态海报与极速视频（《{project.title}》）
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenVisualStage('poster', 'promo')}
                className="px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)]"
              >
                切至 0 积分宣传片模式
              </button>
              <button
                type="button"
                onClick={() => onChangeStage('mv')}
                className="px-2.5 py-1 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[11px] font-semibold"
              >
                前往 Stage 04 · Flow MV
              </button>
            </div>
          </div>
          {embeddedPosterStudio}
        </div>
      )}

      {activeStage === 'mv' && (
        <StageVisualMvView
          project={project}
          boundArtist={boundArtist}
          ledger={ledger}
          hasFinalAudio={Boolean(finalTake)}
          onUpdateProject={updateProject}
          onOpenQuickPromoInStudio={(mode) => handleOpenVisualStage('poster', mode)}
          onLogVideoCredits={(credits, label, quality: VeoQualityMode) =>
            handleLogCredits(quality === '360p-draft' ? 'veo-draft' : 'veo-master', credits, label)
          }
          onCopyText={handleCopyText}
          onExportStudioRenderJson={handleExportStudioRenderJson}
          onNextStage={() => onChangeStage('release')}
        />
      )}

      {activeStage === 'release' && (
        <StageReleaseView
          project={project}
          onUpdateProject={updateProject}
          posterPacks={posterPacks}
          activePosterPack={activePosterPack}
          videoPacks={videoPlatformPacks}
          activeVideoPack={activeVideoPack}
          aiPosterRefining={aiPosterRefining}
          onAiRefinePosters={handleAiRefinePosters}
          onCopyText={handleCopyText}
          onDownloadReleaseKit={handleDownloadReleaseKit}
          onArchiveToVault={handleArchiveToVault}
        />
      )}
    </div>
  );
};
