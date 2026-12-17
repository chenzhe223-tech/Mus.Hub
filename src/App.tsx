import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  FolderArchive,
  Info,
  Mic,
  Radio,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { BrandMotionBadge } from './components/BrandMotionBadge';
import type {
  AppTab,
  DraftItem,
  Palette,
  PosterConfig,
  SocialPost,
  Song,
  UiTheme,
  UserProfile,
} from './types';
import { CURATED_SONGS, PRESET_PALETTES } from './data/curated';
import { audioEngine } from './utils/audioEngine';
import { buildShareUrl, parseShareHash } from './utils/share';
import {
  isMobileOrInAppBrowser,
  isWeChatBrowser,
  triggerImageDownload,
  tryNativeSaveImage,
} from './utils/exporter';
import {
  getThemeMeta,
  loadDrafts,
  loadPosts,
  loadProfile,
  loadTheme,
  saveDrafts,
  savePosts,
  saveProfile,
  saveTheme,
} from './utils/storage';
import { ThemeAtelierSwitcher } from './components/ThemeAtelierSwitcher';
import { GlobalMasterDock } from './components/GlobalMasterDock';
import { PlatformGuideModal } from './components/PlatformGuideModal';
import { StudioView } from './components/StudioView';
import { SocialSquareView } from './components/SocialSquareView';
import { LibraryView } from './components/LibraryView';
import { PublishModal } from './components/PublishModal';
import { ShareModal } from './components/ShareModal';
import { SharedLandingView } from './components/SharedLandingView';
import { RecognizeModal } from './components/RecognizeModal';
import { AiVoiceStudioModal } from './components/AiVoiceStudioModal';
import { CreatorView } from './creator/CreatorView';
import { TrendHubView } from './creator/TrendHubView';
import { ArtistRosterView } from './creator/ArtistRosterView';
import { AlbumAtelierModal } from './creator/AlbumAtelierModal';
import { callCreatorAi, type AiPlanResult } from './creator/aiClient';
import {
  buildMtvShots,
  buildVisualBible,
  MUSIC_RECIPES,
  parseIdeaIntoProject,
  stripArtistNamesForSafePrompt,
} from './creator/presets';
import {
  createDefaultProject,
  deleteProjectHistory,
  loadAiSettings,
  loadAlbums,
  loadCreatorProject,
  loadCreditLedger,
  loadProjectHistory,
  loadProjectsById,
  loadSavedWorks,
  loadTrashWorks,
  loadVirtualArtists,
  saveAlbums,
  saveCreatorProject,
  saveCreditLedger,
  saveProjectToMap,
  saveTrashList,
  saveVirtualArtists,
  saveWorksList,
  upsertProjectHistory,
} from './creator/storage';
import type {
  AlbumProject,
  AlbumTrackSlot,
  AudioTake,
  CreatorProject,
  FlowCreditLedger,
  InboxSongFile,
  ProjectHistoryRecord,
  SavedMusicWork,
  VirtualArtist,
  WorkbenchStage,
} from './creator/types';

const DEFAULT_CONFIG: PosterConfig = {
  mode: 'dynamic',
  productionMode: 'poster',
  template: 'vinyl',
  ratio: '3:4',
  paletteKey: 'auto',
  fontStyle: 'serif',
  lyric: CURATED_SONGS[0].lyric,
  showLyric: true,
  showWave: true,
  showProgress: true,
  showQr: true,
  filmGrain: true,
};

const EMPTY_SCORES = {
  hook: 0,
  lyricFit: 0,
  arrangement: 0,
  vocalTexture: 0,
  cleanMix: 0,
};

export default function App() {
  const [theme, setTheme] = useState<UiTheme>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<AppTab>('hub');
  const [workbenchStage, setWorkbenchStage] = useState<WorkbenchStage>('plan');

  // Music & Poster Studio state
  const [songs, setSongs] = useState<Song[]>(CURATED_SONGS);
  const [selectedSong, setSelectedSong] = useState<Song>(CURATED_SONGS[0]);
  const [config, setConfig] = useState<PosterConfig>(DEFAULT_CONFIG);
  const [extractedPalette, setExtractedPalette] = useState<Palette>(
    CURATED_SONGS[0].palette || PRESET_PALETTES.midnight
  );

  // Social & Library state
  const [posts, setPosts] = useState<SocialPost[]>(() => loadPosts());
  const [drafts, setDrafts] = useState<DraftItem[]>(() => loadDrafts());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());

  // Super Music Production Center state (Flow Plus 10,000 + Artists + Albums + Active Project + Vault)
  const [ledger, setLedger] = useState<FlowCreditLedger>(() => loadCreditLedger());
  const [artists, setArtists] = useState<VirtualArtist[]>(() => loadVirtualArtists());
  const [albums, setAlbums] = useState<AlbumProject[]>(() => loadAlbums());
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [creatorProject, setCreatorProject] = useState<CreatorProject>(() => loadCreatorProject());
  const [projectHistory, setProjectHistory] = useState<ProjectHistoryRecord[]>(() =>
    loadProjectHistory()
  );
  const [savedWorks, setSavedWorks] = useState<SavedMusicWork[]>(() => loadSavedWorks());
  const [trashWorks, setTrashWorks] = useState<SavedMusicWork[]>(() => loadTrashWorks());
  const [inboxFiles, setInboxFiles] = useState<InboxSongFile[]>([]);
  const [inboxTakes, setInboxTakes] = useState<AudioTake[]>([]);
  const [inboxStatus, setInboxStatus] = useState<{
    loading: boolean;
    dirPath: string;
    count: number;
    dedupedCount: number;
    skippedShortCount: number;
    mode: 'full' | 'all';
    error: string | null;
  }>({
    loading: false,
    dirPath: 'D:\\DAVYLAB_Sync\\Inbox',
    count: 0,
    dedupedCount: 0,
    skippedShortCount: 0,
    mode: 'full',
    error: null,
  });

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);

  // Modals
  const [publishModal, setPublishModal] = useState<{ open: boolean; previewUrl: string | null }>({
    open: false,
    previewUrl: null,
  });
  const [recognizeOpen, setRecognizeOpen] = useState(false);
  const [aiVoiceOpen, setAiVoiceOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [shareModal, setShareModal] = useState<{
    open: boolean;
    previewImgUrl: string | null;
    videoBlobUrl: string | null;
    videoExt?: 'mp4' | 'webm';
    encoderMode?: 'webcodecs' | 'mediarecorder';
  }>({
    open: false,
    previewImgUrl: null,
    videoBlobUrl: null,
  });
  const [landingData, setLandingData] = useState<{
    song: Song;
    config: PosterConfig;
    palette: Palette;
    authorName: string;
    caption: string;
  } | null>(null);

  const [toast, setToast] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: '',
  });
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast({ visible: true, message });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  // Persistence effects
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => savePosts(posts), [posts]);
  useEffect(() => saveDrafts(drafts), [drafts]);
  useEffect(() => saveProfile(profile), [profile]);
  useEffect(() => saveCreditLedger(ledger), [ledger]);
  useEffect(() => saveVirtualArtists(artists), [artists]);
  useEffect(() => saveAlbums(albums), [albums]);
  useEffect(() => {
    saveCreatorProject(creatorProject);
    saveProjectToMap(creatorProject);
    const linkedAlb = creatorProject.albumId
      ? albums.find((a) => a.id === creatorProject.albumId)
      : undefined;
    setProjectHistory(upsertProjectHistory(creatorProject, linkedAlb?.title));
  }, [creatorProject]);
  useEffect(() => saveWorksList(savedWorks), [savedWorks]);
  useEffect(() => saveTrashList(trashWorks), [trashWorks]);

  useEffect(() => {
    const sync = () => {
      setIsPlaying(audioEngine.isPlaying());
      setPlayingSongId(audioEngine.getCurrentSongId());
    };
    sync();
    return audioEngine.subscribe(sync);
  }, []);

  useEffect(() => {
    const parsed = parseShareHash(window.location.hash);
    if (parsed) {
      setLandingData({
        song: parsed.song,
        config: parsed.config,
        palette:
          parsed.config.paletteKey === 'auto'
            ? parsed.palette || PRESET_PALETTES.midnight
            : PRESET_PALETTES[parsed.config.paletteKey],
        authorName: parsed.authorName,
        caption: parsed.caption,
      });
    }
  }, []);

  // Local Inbox Auto-Scanner (Full Songs Only + Deduped by Fingerprint & Normalized Title)
  const syncLocalInbox = useCallback(
    async (silent = false, mode: 'full' | 'all' = 'full') => {
      setInboxStatus((prev) => ({ ...prev, loading: true, error: null, mode }));
      try {
        const res = await fetch(`/api/local-inbox?mode=${mode}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as {
          ok?: boolean;
          dirPath?: string;
          inboxDir?: string;
          dedupedCount?: number;
          skippedShortCount?: number;
          files?: InboxSongFile[];
        };
        const files = Array.isArray(data.files) ? data.files : [];
        setInboxFiles(files);
        setInboxStatus({
          loading: false,
          dirPath: data.dirPath || data.inboxDir || 'D:\\DAVYLAB_Sync\\Inbox',
          count: files.length,
          dedupedCount: data.dedupedCount || 0,
          skippedShortCount: data.skippedShortCount || 0,
          mode,
          error: null,
        });

        setInboxTakes((prev) => {
          const existing = new Set(prev.map((t) => t.fileName));
          const toAdd: AudioTake[] = [];
          for (const f of files.slice(0, 12)) {
            if (!existing.has(f.name)) {
              toAdd.push({
                id: `inbox_${f.fingerprint || f.name}_${Date.now()}`,
                fileName: f.name,
                objectUrl: f.url,
                sourceType: 'inbox',
                durationSec: 0,
                scores: { ...EMPTY_SCORES },
                issues: [],
                customRevisionNote: '',
                isFinal: false,
              });
            }
          }
          if (toAdd.length === 0) return prev;
          return [...toAdd, ...prev].slice(0, 12);
        });

        if (!silent) {
          showToast(
            files.length > 0
              ? `已扫描完整歌曲 ${files.length} 首（去重 ${data.dedupedCount || 0}、过滤短片 ${data.skippedShortCount || 0}）`
              : '本地 Inbox 暂无完整歌曲文件'
          );
        }
      } catch {
        setInboxStatus((prev) => ({
          ...prev,
          loading: false,
          error: '本地同步服务未开启（可手动上传音频）',
        }));
        if (!silent) showToast('未检测到本地同步服务，请点击「手动拖入音频」');
      }
    },
    [showToast]
  );

  useEffect(() => {
    void syncLocalInbox(true);
  }, [syncLocalInbox]);

  const handleAddManualTakes = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: AudioTake[] = Array.from(files).map((file, idx) => ({
      id: `manual_${Date.now()}_${idx}`,
      fileName: file.name,
      objectUrl: URL.createObjectURL(file),
      sourceType: 'manual',
      durationSec: 0,
      scores: { ...EMPTY_SCORES },
      issues: [],
      customRevisionNote: '',
      isFinal: false,
    }));
    setInboxTakes((prev) => [...added, ...prev].slice(0, 12));
    showToast(`已导入 ${added.length} 首音频至盲测台`);
  };

  const activePalette = useMemo<Palette>(() => {
    if (config.paletteKey === 'auto') {
      return extractedPalette || selectedSong.palette || PRESET_PALETTES.midnight;
    }
    return PRESET_PALETTES[config.paletteKey] || PRESET_PALETTES.midnight;
  }, [config.paletteKey, extractedPalette, selectedSong.palette]);

  const studioShareUrl = useMemo(
    () => buildShareUrl(selectedSong, config, profile.name),
    [selectedSong, config, profile.name]
  );

  const handleToggleTheme = (next: UiTheme) => {
    if (next === theme) return;
    setTheme(next);
    const meta = getThemeMeta(next);
    showToast(`已切换至「${meta.label}」视觉氛围`);
  };

  const handleSelectSong = (nextSong: Song, autoPlay = false) => {
    audioEngine.stop();
    setSelectedSong(nextSong);
    setConfig((prev) => ({
      ...prev,
      lyric: nextSong.lyric || `正在单曲循环《${nextSong.title}》，把这段旋律留给你。`,
    }));
    if (nextSong.palette) {
      setExtractedPalette(nextSong.palette);
    }
    if (autoPlay) {
      void audioEngine.play(nextSong).then((res) => {
        if (!res.ok && res.message) showToast(res.message);
      });
    }
  };

  const handleUpdateSongMeta = (patch: Partial<Song>) => {
    setSelectedSong((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateConfig = (patch: Partial<PosterConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveDraft = (pngUrl: string | null) => {
    const nextDraft: DraftItem = {
      id: `draft-${Date.now()}`,
      song: selectedSong,
      config,
      thumbnailUrl: pngUrl || selectedSong.cover,
      savedAt: Date.now(),
    };
    setDrafts((prev) => [nextDraft, ...prev]);
    showToast('已归档至「03 资产库 · 海报草稿」');
  };

  const handlePublishConfirm = (caption: string, tags: string[]) => {
    const newPost: SocialPost = {
      id: `post-${Date.now()}`,
      author: {
        name: profile.name,
        handle: profile.handle,
        avatar: profile.avatar,
        bio: profile.bio,
      },
      song: selectedSong,
      config: { ...config },
      palette: activePalette,
      caption,
      tags,
      thumbnailUrl: publishModal.previewUrl || selectedSong.cover,
      likes: 1,
      likedByMe: true,
      savedByMe: false,
      comments: [],
      createdAt: Date.now(),
      isMine: true,
    };

    setPosts((prev) => [newPost, ...prev]);
    setPublishModal({ open: false, previewUrl: null });
    setActiveTab('discover');
    showToast('唱片海报已上架至「04 探索墙」');
  };

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      )
    );
  };

  const handleToggleSave = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextSaved = !p.savedByMe;
        showToast(nextSaved ? '已收入「03 资产库 · 收藏灵感」' : '已移出收藏');
        return { ...p, savedByMe: nextSaved };
      })
    );
  };

  const handleAddComment = (postId: string, content: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: profile.name,
                  avatar: profile.avatar,
                  content,
                  createdAt: Date.now(),
                },
              ],
            }
          : p
      )
    );
  };

  const handleRemixStyle = (post: SocialPost) => {
    audioEngine.stop();
    setSelectedSong(post.song);
    setConfig({ ...post.config });
    setExtractedPalette(post.palette);
    setActiveTab('studio');
    showToast(`已载入「${post.author.name}」的同款版式与色调`);
  };

  const handleLoadDraft = (draft: DraftItem) => {
    audioEngine.stop();
    setSelectedSong(draft.song);
    setConfig(draft.config);
    if (draft.song.palette) setExtractedPalette(draft.song.palette);
    setActiveTab('studio');
    showToast(`已恢复草稿《${draft.song.title}》`);
  };

  // Start a single project from Trend proposal or Seed
  const handleStartSingleFromSeed = (seed: {
    title?: string;
    userIdea: string;
    recipeId?: string;
    moodText?: string;
    referenceSourceNote?: string;
    albumId?: string;
    albumTrackId?: string;
    artistId?: string;
  }) => {
    const base = createDefaultProject();
    const generated = parseIdeaIntoProject(seed.userIdea, base);
    const boundArtist =
      (seed.artistId ? artists.find((a) => a.id === seed.artistId) : null) ||
      (creatorProject.artistId ? artists.find((a) => a.id === creatorProject.artistId) : null) ||
      artists[0] ||
      null;
    const next: CreatorProject = {
      ...base,
      ...generated,
      artistId: boundArtist?.id,
      artistName: boundArtist?.stageName || creatorProject.artistName || profile.name,
      vocalType:
        boundArtist?.gender === 'male'
          ? 'male'
          : boundArtist?.gender === 'female'
            ? 'female'
            : generated.vocalType || base.vocalType,
      title: seed.title || generated.title || base.title,
      recipeId: seed.recipeId || generated.recipeId || base.recipeId,
      moodText: seed.moodText || generated.moodText || base.moodText,
      userIdea: seed.userIdea,
      referenceSourceNote: seed.referenceSourceNote || '',
      albumId: seed.albumId,
      albumTrackId: seed.albumTrackId,
      workflowStatus: 'planning',
      updatedAt: Date.now(),
    };
    next.visualBible = buildVisualBible(next, boundArtist);
    setCreatorProject(next);
    setWorkbenchStage('plan');
    setActiveTab('workbench');
    showToast(`已立项《${next.title}》（主唱：${boundArtist?.stageName || next.artistName}）`);
  };

  // Open an album track in workbench (reusing saved project if exists)
  const handleOpenTrackInWorkbench = (album: AlbumProject, track: AlbumTrackSlot) => {
    if (album.preferredTheme && album.preferredTheme !== theme) {
      setTheme(album.preferredTheme);
    }
    const existingMap = loadProjectsById();
    if (track.projectId && existingMap[track.projectId]) {
      setCreatorProject(existingMap[track.projectId]);
      setWorkbenchStage('plan');
      setActiveTab('workbench');
      showToast(`已切换至专辑曲目 ${String(track.trackNumber).padStart(2, '0')}《${track.title}》`);
      return;
    }

    const base = createDefaultProject();
    const recipe = MUSIC_RECIPES.find((r) => r.id === track.recipeId) || MUSIC_RECIPES[0];
    const boundArtist =
      artists.find((a) => a.id === (track.artistId || album.artistId)) || null;
    const next: CreatorProject = {
      ...base,
      id: `proj_${album.id}_${track.id}`,
      title: track.title,
      artistId: boundArtist?.id,
      artistName: boundArtist?.stageName || album.artistName || profile.name,
      customGenreLabel: track.genreLabel || recipe.name,
      recipeId: recipe.id,
      vocalType: track.vocalType,
      moodText: track.mood,
      userIdea: `${track.briefIdea}（${track.hookConcept}）`,
      coreImagery: `${album.moodImagery || album.visualStyleNote}；${track.briefIdea}`,
      spiritNote: `${album.title} Track ${track.trackNumber} · ${track.hookConcept}`,
      visualBible: buildVisualBible(
        { ...base, title: track.title, coreImagery: track.briefIdea },
        boundArtist
      ),
      shots: buildMtvShots(recipe, 'multi-scene', track.briefIdea, track.title),
      albumId: album.id,
      albumTrackId: track.id,
      workflowStatus: track.status,
      updatedAt: Date.now(),
    };

    // Link projectId back to album slot
    setAlbums((prev) =>
      prev.map((a) =>
        a.id !== album.id
          ? a
          : {
              ...a,
              tracks: a.tracks.map((t) =>
                t.id === track.id ? { ...t, projectId: next.id } : t
              ),
              updatedAt: Date.now(),
            }
      )
    );
    setCreatorProject(next);
    setWorkbenchStage('plan');
    setActiveTab('workbench');
    showToast(`已展开专辑曲目《${track.title}》（已继承整专视觉母版）`);
  };

  // Extract copyright-free musical DNA from any chart/wall/recognized song
  const handleExtractSongDna = async (song: Song) => {
    showToast(`正在拆解《${song.title}》的爆款曲风与情绪基因...`);
    const aiSettings = loadAiSettings();
    const safeTitle = stripArtistNamesForSafePrompt(song.title);
    const localSeed = `参考流行曲目《${safeTitle}》的编曲张力、节奏骨架（约 ${song.bpm || 92} BPM）与情感表达，创作一首 100% 原创、无版权重叠的高记忆度单曲`;

    const aiRes = await callCreatorAi<AiPlanResult>('song-dna', aiSettings, {
      title: song.title,
      artist: song.artist,
      album: song.album,
      bpm: song.bpm,
      lyricSample: (song.lyric || '').slice(0, 80),
    });

    if (aiRes.ok && aiRes.data && aiRes.data.title) {
      const d = aiRes.data;
      const base = createDefaultProject();
      const recipe = MUSIC_RECIPES.find((r) => r.id === d.recipeId) || MUSIC_RECIPES[0];
      const next: CreatorProject = {
        ...base,
        title: d.title || base.title,
        artistName: creatorProject.artistName || profile.name,
        recipeId: recipe.id,
        vocalType: d.vocalType || recipe.defaultVocal,
        tempoLevel: d.tempoLevel || recipe.tempoLevel,
        moodText: d.moodText || recipe.mood,
        coreImagery: d.coreImagery || base.coreImagery,
        spiritNote: d.spiritNote || base.spiritNote,
        userIdea: d.userIdea || localSeed,
        lyrics: d.vocalType === 'instrumental' ? '' : d.lyrics || base.lyrics,
        aiEnglishStylePrompt: d.englishStylePrompt,
        referenceSourceNote:
          d.referenceSourceNote || `去版权音乐基因拆解（BPM ${song.bpm || recipe.bpm} · 现代流行结构）`,
        aiEngineUsed: aiRes.engineLabel,
        workflowStatus: 'planning',
        updatedAt: Date.now(),
      };
      next.visualBible = buildVisualBible(next);
      setCreatorProject(next);
      setWorkbenchStage('plan');
      setActiveTab('workbench');
      showToast(`已通过 ${aiRes.engineLabel} 拆解基因并生成全新原创企划《${next.title}》`);
      return;
    }

    handleStartSingleFromSeed({
      userIdea: localSeed,
      referenceSourceNote: `去版权化节奏与氛围参考（约 ${song.bpm || 92} BPM，保留情绪张力与 30s 副歌钩子结构）`,
    });
  };

  // Sync creator project status back to linked album track automatically
  const handleChangeCreatorProject = (next: CreatorProject) => {
    setCreatorProject(next);
    if (next.albumId && next.albumTrackId && next.workflowStatus) {
      setAlbums((prev) =>
        prev.map((a) =>
          a.id !== next.albumId
            ? a
            : {
                ...a,
                tracks: a.tracks.map((t) =>
                  t.id === next.albumTrackId
                    ? { ...t, title: next.title || t.title, status: next.workflowStatus || t.status }
                    : t
                ),
                updatedAt: Date.now(),
              }
        )
      );
    }
  };

  const handleDownloadFromShareModal = async () => {
    if (!shareModal.previewImgUrl) {
      showToast('当前外部封面受跨域限制，请上传本地封面图后导出');
      return;
    }
    if (isMobileOrInAppBrowser()) {
      if (!isWeChatBrowser()) {
        const res = await tryNativeSaveImage(shareModal.previewImgUrl, selectedSong.title);
        if (res === 'shared') {
          showToast('已调起系统菜单，请选择「存储图像」保存到相册');
          return;
        }
        if (res === 'cancelled') return;
      }
      if (!isWeChatBrowser()) {
        triggerImageDownload(shareModal.previewImgUrl, selectedSong.title);
      }
      showToast('如未自动下载，请直接长按上方海报图片 → 保存到手机相册');
      return;
    }
    triggerImageDownload(shareModal.previewImgUrl, selectedSong.title);
    showToast('高清印刷版 PNG 已开始下载');
  };

  const remainingMonthly = Math.max(0, ledger.monthlyLimit - ledger.usedCredits);
  const creditRatioPct = Math.min(
    100,
    Math.max(2, Math.round((remainingMonthly / Math.max(1, ledger.monthlyLimit)) * 100))
  );

  const NAV_ITEMS: {
    id: AppTab;
    code: string;
    label: string;
    shortLabel: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'hub', code: '01', label: '趋势总控', shortLabel: '总控', icon: Compass },
    {
      id: 'artists',
      code: '02',
      label: '艺人经纪',
      shortLabel: '艺人',
      icon: UserCheck,
      badge: artists.length,
    },
    { id: 'workbench', code: '03', label: '音乐制造台', shortLabel: '制造台', icon: Sparkles },
    {
      id: 'vault',
      code: '04',
      label: '资产唱片库',
      shortLabel: '资产库',
      icon: FolderArchive,
      badge: savedWorks.length + albums.length,
    },
    {
      id: 'discover',
      code: '05',
      label: '探索唱片墙',
      shortLabel: '探索墙',
      icon: Radio,
      badge: posts.length,
    },
  ];

  const editingAlbum = useMemo(
    () => (editingAlbumId ? albums.find((a) => a.id === editingAlbumId) || null : null),
    [albums, editingAlbumId]
  );

  const handleCreateCustomAlbumForArtist = (artist: VirtualArtist) => {
    const dummy = createDefaultProject();
    dummy.title = `${artist.stageName} · 首张概念 EP`;
    dummy.coreImagery = artist.appearanceSummaryZh;
    const vocalFromArtist =
      artist.gender === 'male' ? 'male' : artist.gender === 'female' ? 'female' : 'female';

    const freshAlbum: AlbumProject = {
      id: `alb_${Date.now()}`,
      title: `《${artist.stageName} · VOL.01》`,
      subtitle: `${artist.englishName || 'DAVYLAB'} DEBUT EP`,
      artistName: artist.stageName,
      artistId: artist.id,
      concept: `由 DAVYLAB 为签约艺人 ${artist.stageName} 打造的跨曲风出道精品 EP，融合主打冲榜与深度耐听曲目。`,
      moodImagery: artist.appearanceSummaryZh,
      targetAudience: artist.laneLabel,
      visualStyleNote: artist.appearanceSummaryZh,
      palette: { primary: '#d4a359', secondary: '#4b735f', surface: '#141311', ink: '#f2ede4' },
      preferredTheme: theme,
      visualBible: buildVisualBible(dummy, artist),
      budgetCredits: 450,
      tracks: [
        {
          id: `trk_${Date.now()}_1`,
          trackNumber: 1,
          title: '主打曲 · 第一频率',
          role: 'lead-single',
          genreLabel: artist.signatureGenres[0] || '都市主打流行',
          mood: '强记忆点、高收藏',
          bpm: 88,
          recipeId: 'rainy-mandopop',
          vocalType: vocalFromArtist,
          artistId: artist.id,
          briefIdea: `展现 ${artist.stageName} 核心声线辨识度的第一主打`,
          hookConcept: '副歌首句强钩子记忆点',
          status: 'planning',
        },
        {
          id: `trk_${Date.now()}_2`,
          trackNumber: 2,
          title: '夜色律动信号',
          role: 'lead-single',
          genreLabel: artist.signatureGenres[1] || '复古律动流行',
          mood: '高转发、节奏抓耳',
          bpm: 110,
          recipeId: 'sunset-citypop',
          vocalType: vocalFromArtist,
          artistId: artist.id,
          briefIdea: '前 5 秒律动爆发，专为短视频传播与高转发设计',
          hookConcept: '洗脑律动副歌 + 卡点鼓组',
          status: 'planning',
        },
        {
          id: `trk_${Date.now()}_3`,
          trackNumber: 3,
          title: '未寄出的手写信',
          role: 'deep-cut',
          genreLabel: artist.signatureGenres[2] || '原声叙事民谣',
          mood: '细腻克制、耐听复播',
          bpm: 80,
          recipeId: 'travel-folk',
          vocalType: vocalFromArtist,
          artistId: artist.id,
          briefIdea: '褪去繁复编曲展现纯正声纹魅力的专辑深度佳作',
          hookConcept: '贴耳人声与原声吉他共鸣',
          status: 'planning',
        },
        {
          id: `trk_${Date.now()}_4`,
          trackNumber: 4,
          title: '天亮前与星光和解',
          role: 'closer',
          genreLabel: artist.signatureGenres[3] || '电影感钢琴慢板',
          mood: '温暖治愈、高级收尾',
          bpm: 74,
          recipeId: 'midnight-lofi',
          vocalType: vocalFromArtist,
          artistId: artist.id,
          briefIdea: '整张 EP 的治愈收官之作，拉满复听留白感',
          hookConcept: '渐弱钢琴与标志性尾音',
          status: 'planning',
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setAlbums((prev) => [freshAlbum, ...prev]);
    setEditingAlbumId(freshAlbum.id);
    showToast(`已为《${artist.stageName}》创建出道专辑，可自由自定义全要素`);
  };

  // Aggregate Platform-Made Original Songs for StudioView A-Track Picker (deduped)
  const platformSongs = useMemo<Song[]>(() => {
    const result: Song[] = [];
    const seenKeys = new Set<string>();
    const addUnique = (s: Song) => {
      const k = `${s.title.trim().toLowerCase()}|${(s.previewUrl || '').trim()}`;
      if (seenKeys.has(k)) return;
      seenKeys.add(k);
      result.push(s);
    };

    // 1. Archived Original Masters
    for (const w of savedWorks) {
      const boundArtist = artists.find((a) => a.id === w.projectSnapshot.artistId);
      const firstLine =
        w.projectSnapshot.lyrics
          .split('\n')
          .map((l) => l.trim())
          .find((l) => l && !l.startsWith('[')) || w.projectSnapshot.spiritNote;
      addUnique({
        id: `vault-master-${w.id}`,
        title: w.title,
        artist: w.fullCredit,
        album: 'DAVYLAB 原创母带',
        duration: '03:15',
        cover:
          boundArtist?.avatarDataUrl ||
          'https://images.unsplash.com/photo-1614613534508-65cbf2c3a464?auto=format&fit=crop&w=800&q=80',
        lyric: firstLine || w.title,
        previewUrl: w.audioUrl || null,
        source: 'local',
        isAiOriginal: true,
      });
    }

    // 2. Local Inbox Full Songs (deduped)
    for (const f of inboxFiles) {
      addUnique({
        id: `inbox-full-${f.fingerprint}`,
        title: f.title,
        artist: `${creatorProject.artistName || profile.name} · Produced by DAVYLAB`,
        album: '本地 Inbox 完整歌曲',
        duration: '03:20',
        cover:
          artists.find((a) => a.id === creatorProject.artistId)?.avatarDataUrl ||
          'https://images.unsplash.com/photo-1614613534508-65cbf2c3a464?auto=format&fit=crop&w=800&q=80',
        lyric: creatorProject.spiritNote || `原创曲目《${f.title}》`,
        previewUrl: f.url,
        source: 'local',
        isAiOriginal: true,
      });
    }

    // 3. Active Workbench Project (even before audio uploaded)
    const activeArtist = artists.find((a) => a.id === creatorProject.artistId);
    const activeHeroLine =
      creatorProject.lyrics
        .split('\n')
        .map((l) => l.trim())
        .find((l) => l && !l.startsWith('[')) || creatorProject.spiritNote;
    addUnique({
      id: `active-proj-${creatorProject.id}`,
      title: creatorProject.title || '当前在制单曲',
      artist: `${activeArtist?.stageName || creatorProject.artistName || profile.name} · Produced by DAVYLAB`,
      album: '制造台在制工程',
      duration: '03:10',
      cover:
        activeArtist?.avatarDataUrl ||
        'https://images.unsplash.com/photo-1614613534508-65cbf2c3a464?auto=format&fit=crop&w=800&q=80',
      lyric: activeHeroLine || creatorProject.title,
      previewUrl: inboxFiles[0]?.url || null,
      source: 'local',
      isAiOriginal: true,
    });

    return result;
  }, [savedWorks, inboxFiles, creatorProject, artists, profile.name]);

  const buildStudioElement = (standaloneMode: boolean) => (
    <StudioView
      key={standaloneMode ? 'studio-standalone' : 'studio-embedded'}
      standaloneMode={standaloneMode}
      platformSongs={platformSongs}
      song={selectedSong}
      songs={songs}
      config={config}
      activePalette={activePalette}
      isPlaying={isPlaying && playingSongId === selectedSong.id}
      authorName={profile.name}
      onSelectSong={handleSelectSong}
      onUpdateSongs={setSongs}
      onUpdateSongMeta={handleUpdateSongMeta}
      onUpdateConfig={handleUpdateConfig}
      onPaletteExtracted={setExtractedPalette}
      onToggleAudio={() => {
        void audioEngine.toggle(selectedSong).then((res) => {
          if (!res.ok && res.message) showToast(res.message);
        });
      }}
      onOpenShare={(pngUrl, videoUrl, videoMeta) =>
        setShareModal({
          open: true,
          previewImgUrl: pngUrl,
          videoBlobUrl: videoUrl || null,
          videoExt: videoMeta?.ext,
          encoderMode: videoMeta?.encoderMode,
        })
      }
      onOpenPublish={(previewUrl) => setPublishModal({ open: true, previewUrl })}
      onOpenRecognize={() => setRecognizeOpen(true)}
      onOpenAiVoice={() => setAiVoiceOpen(true)}
      onSaveDraft={handleSaveDraft}
      showToast={showToast}
    />
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] studio-grain text-[var(--ink-primary)] transition-colors duration-300">
      {/* Desktop Left Navigation Rail */}
      <aside
        className="hidden md:flex fixed inset-y-0 left-0 z-40 w-[72px] xl:w-[220px] flex-col justify-between border-r border-[var(--line-subtle)] py-4 px-2.5 xl:px-4"
        style={{ backgroundColor: 'var(--bg-rail)' }}
      >
        <div className="space-y-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('hub')}
            className="w-full flex items-center justify-center xl:justify-start gap-2.5 text-left group px-1"
          >
            <BrandMotionBadge isPlaying={isPlaying} size={36} />
            <div className="hidden xl:block leading-tight min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-editorial text-base font-semibold tracking-wide text-[var(--ink-primary)]">
                  音画
                </span>
                <span className="font-tech text-[9px] tracking-[0.2em] text-[var(--accent)] uppercase">
                  SUPER
                </span>
              </div>
              <div className="font-tech text-[8px] tracking-[0.14em] text-[var(--ink-muted)] truncate">
                {getThemeMeta(theme).editionTag}
              </div>
            </div>
          </button>

          {/* 4 Core Domain Nav */}
          <nav className="space-y-1">
            <div className="hidden xl:block px-2 pb-1 font-tech text-[9px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              PRODUCTION DOMAINS
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`tactile-key w-full flex items-center justify-center xl:justify-between px-2.5 py-2.5 rounded-xl border transition ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--ink-primary)] font-semibold'
                      : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                      }`}
                    />
                    <span className="hidden xl:inline text-xs truncate">{item.label}</span>
                  </div>
                  <div className="hidden xl:flex items-center gap-1.5 shrink-0">
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="font-tech text-[9px] text-[var(--ink-muted)]">
                        {item.badge}
                      </span>
                    )}
                    <span
                      className={`font-tech text-[9px] ${
                        active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {item.code}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Classic Standalone Poster Quick Mode */}
            <div className="pt-3 mt-3 border-t border-[var(--line-subtle)]">
              <button
                type="button"
                onClick={() => setActiveTab('studio')}
                title="独立音画海报 / 宣传片速制台"
                className={`tactile-key w-full flex items-center justify-center xl:justify-between px-2.5 py-2 rounded-xl border transition ${
                  activeTab === 'studio'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  <span className="hidden xl:inline text-[11px]">经典海报速制台</span>
                </div>
                <span className="hidden xl:inline font-tech text-[9px] text-[var(--ink-muted)]">
                  FAST
                </span>
              </button>
            </div>
          </nav>
        </div>

        {/* Bottom Plus 10,000 Credit Meter & Brand Endorsement */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setActiveTab('hub')}
            className="hidden xl:block w-full text-left p-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] transition space-y-1.5"
          >
            <div className="flex items-center justify-between font-tech text-[9px] text-[var(--ink-muted)]">
              <span>FLOW PLUS</span>
              <span className="text-[var(--accent)]">{creditRatioPct}%</span>
            </div>
            <div className="font-tech text-sm font-bold text-[var(--ink-primary)]">
              {remainingMonthly.toLocaleString()}{' '}
              <span className="text-[10px] font-normal text-[var(--ink-muted)]">/ 10,000</span>
            </div>
            <div className="w-full h-1 rounded-full bg-[var(--bg-inset)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${creditRatioPct}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="hidden xl:flex w-full items-center justify-between px-1 py-1 rounded-lg text-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition"
            title="平台介绍与知识产权合规声明"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-secondary)]">
              <span
                className="inline-flex items-center justify-center w-4 h-4 rounded text-[8px] font-bold"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                DL
              </span>
              By DAVYLAB
            </span>
            <span className="font-tech text-[9px]">AIGC 合规</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-[72px] xl:pl-[220px] pb-32 md:pb-20">
        {/* Top Precision Status Bar */}
        <header
          className="sticky top-0 z-30 h-14 border-b border-[var(--line-subtle)] backdrop-blur-md"
          style={{ backgroundColor: 'var(--bg-header)' }}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
            {/* Mobile Brand + Desktop Context Indicator */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveTab('hub')}
                className="md:hidden flex items-center gap-2 shrink-0"
              >
                <BrandMotionBadge isPlaying={isPlaying} size={30} />
                <span className="font-editorial text-base font-semibold text-[var(--ink-primary)]">
                  音画
                </span>
              </button>

              <div className="hidden md:flex items-center gap-2 text-xs min-w-0">
                <span className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
                  {activeTab === 'hub'
                    ? '01 TREND COMMAND'
                    : activeTab === 'artists'
                      ? '02 AI TALENT AGENCY'
                      : activeTab === 'workbench'
                        ? '03 MUSIC WORKBENCH'
                        : activeTab === 'vault'
                          ? '04 MASTER VAULT'
                          : activeTab === 'discover'
                            ? '05 DISCOVER WALL'
                            : 'FAST POSTER STUDIO'}
                </span>
                <span className="text-[var(--line-strong)]">/</span>
                <span className="text-[var(--ink-secondary)] truncate max-w-[260px]">
                  当前工程：《{creatorProject.title || '未命名单曲'}》
                </span>
              </div>
            </div>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setRecognizeOpen(true)}
                className="tactile-key inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] font-medium text-[var(--ink-primary)]"
                title="听歌识曲 · 可作灵感采样"
              >
                <Mic className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden lg:inline">识曲</span>
              </button>

              <button
                type="button"
                onClick={() => setAiVoiceOpen(true)}
                className="tactile-key inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-[11px] font-medium text-[var(--accent)]"
                title="AI 声纹演唱 · 可作 Flow Sing-to-Song 参考源"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">AI 声纹</span>
              </button>

              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="tactile-key inline-flex items-center gap-1 px-2 py-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                title="平台介绍与知识产权合规说明"
              >
                <Info className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden xl:inline">说明</span>
              </button>

              <ThemeAtelierSwitcher theme={theme} onChange={handleToggleTheme} />

              <button
                type="button"
                onClick={() => setActiveTab('vault')}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] transition"
                title="进入资产库与档案"
              >
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="text-[11px] text-[var(--ink-primary)] max-w-[72px] truncate hidden lg:inline">
                  {profile.name}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Stage */}
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
          {activeTab === 'hub' && (
            <TrendHubView
              ledger={ledger}
              onUpdateLedger={setLedger}
              artists={artists}
              albums={albums}
              onCreateAlbum={(alb, openAtelier) => {
                setAlbums((prev) => [alb, ...prev]);
                if (openAtelier) setEditingAlbumId(alb.id);
              }}
              onEditAlbumAtelier={(alb) => setEditingAlbumId(alb.id)}
              onDeleteAlbum={(id) => {
                setAlbums((prev) => prev.filter((a) => a.id !== id));
                showToast('已移除该专辑企划');
              }}
              activeProject={creatorProject}
              savedWorks={savedWorks}
              inboxCount={inboxTakes.length}
              onRefreshInbox={() => void syncLocalInbox(false)}
              onStartSingleFromSeed={handleStartSingleFromSeed}
              onOpenTrackInWorkbench={handleOpenTrackInWorkbench}
              onExtractSongDna={(song) => void handleExtractSongDna(song)}
              onPlaySong={(song) => handleSelectSong(song, true)}
              onGoToWorkbench={(stage) => {
                if (stage) setWorkbenchStage(stage);
                setActiveTab('workbench');
              }}
              onGoToArtists={() => setActiveTab('artists')}
              showToast={showToast}
            />
          )}

          {activeTab === 'artists' && (
            <ArtistRosterView
              artists={artists}
              onChangeArtists={setArtists}
              albums={albums}
              savedWorks={savedWorks}
              onLaunchSingleForArtist={(artist) =>
                handleStartSingleFromSeed({
                  title: `${artist.stageName} · 全新主打单曲`,
                  userIdea: `为签约艺人 ${artist.stageName}（${artist.laneLabel}）定制一首高收听、强辨识度的原创单曲`,
                  artistId: artist.id,
                  moodText: artist.signatureGenres.join(' / '),
                })
              }
              onLaunchAlbumForArtist={handleCreateCustomAlbumForArtist}
              showToast={showToast}
            />
          )}

          {activeTab === 'workbench' && (
            <CreatorView
              authorName={profile.name}
              artists={artists}
              ledger={ledger}
              onUpdateLedger={setLedger}
              project={creatorProject}
              projectHistory={projectHistory}
              onLoadHistoryProject={(rec) => {
                setCreatorProject(rec.snapshot);
                setWorkbenchStage('plan');
                showToast(`已恢复历史策划档案《${rec.title}》`);
              }}
              onChangeProject={handleChangeCreatorProject}
              activeStage={workbenchStage}
              onChangeStage={setWorkbenchStage}
              albums={albums}
              onSwitchAlbumTrack={handleOpenTrackInWorkbench}
              onArchiveWork={(work) => {
                setSavedWorks((prev) => [work, ...prev.filter((w) => w.id !== work.id)]);
                showToast(`已将母带《${work.title}》归档至「04 资产唱片库」`);
              }}
              onSyncSongToStudio={(originalSong, targetMode) => {
                setSongs((prev) => [originalSong, ...prev.filter((s) => s.id !== originalSong.id)]);
                handleSelectSong(originalSong, false);
                if (targetMode) {
                  setConfig((prev) => ({ ...prev, productionMode: targetMode }));
                }
              }}
              embeddedPosterStudio={buildStudioElement(false)}
              inboxStatus={inboxStatus}
              inboxTakes={inboxTakes}
              onSyncInbox={(silent) => void syncLocalInbox(silent, inboxStatus.mode)}
              onAddManualTakes={handleAddManualTakes}
              onUpdateTakes={setInboxTakes}
              showToast={showToast}
            />
          )}

          {activeTab === 'studio' && buildStudioElement(true)}

          {activeTab === 'vault' && (
            <LibraryView
              profile={profile}
              posts={posts}
              drafts={drafts}
              savedWorks={savedWorks}
              trashWorks={trashWorks}
              albums={albums}
              inboxFiles={inboxFiles}
              inboxMeta={{
                loading: inboxStatus.loading,
                dirPath: inboxStatus.dirPath,
                dedupedCount: inboxStatus.dedupedCount,
                skippedShortCount: inboxStatus.skippedShortCount,
                mode: inboxStatus.mode,
              }}
              projectHistory={projectHistory}
              onRefreshInbox={(mode) => void syncLocalInbox(true, mode || inboxStatus.mode)}
              onSendInboxToPoster={(file) => {
                const boundArtist = artists.find((a) => a.id === creatorProject.artistId);
                const inboxSong: Song = {
                  id: `inbox-song-${file.fingerprint}`,
                  title: file.title,
                  artist: `${boundArtist?.stageName || profile.name} · Produced by DAVYLAB`,
                  album: '本地 Inbox 完整歌曲',
                  duration: '03:20',
                  cover:
                    boundArtist?.avatarDataUrl ||
                    'https://images.unsplash.com/photo-1614613534508-65cbf2c3a464?auto=format&fit=crop&w=800&q=80',
                  lyric: `正在循环原创曲目《${file.title}》`,
                  previewUrl: file.url,
                  source: 'local',
                  isAiOriginal: true,
                };
                setSongs((prev) => [inboxSong, ...prev.filter((s) => s.id !== inboxSong.id)]);
                handleSelectSong(inboxSong, false);
                setActiveTab('studio');
                showToast(`已将完整歌曲《${file.title}》送入独立音画海报模块`);
              }}
              onSendInboxToWorkbench={(file) => {
                const base = createDefaultProject();
                const boundArtist = artists[0] || null;
                const next: CreatorProject = {
                  ...base,
                  title: file.title,
                  artistId: boundArtist?.id,
                  artistName: boundArtist?.stageName || profile.name,
                  userIdea: `为本地完整成品曲《${file.title}》策划宣发、动态海报与导演级 MV`,
                  workflowStatus: 'reviewing',
                  sourceCategory: 'single',
                };
                setCreatorProject(next);
                setWorkbenchStage('mv');
                setActiveTab('workbench');
                showToast(`已将《${file.title}》建档送入制造台导演 MV 工作室`);
              }}
              onLoadHistoryProject={(rec) => {
                setCreatorProject(rec.snapshot);
                setWorkbenchStage('plan');
                setActiveTab('workbench');
                showToast(`已恢复策划历史档案《${rec.title}》`);
              }}
              onDeleteHistoryProject={(id) => {
                setProjectHistory(deleteProjectHistory(id));
                showToast('已删除该策划历史档案');
              }}
              onLoadMusicWork={(work) => {
                setCreatorProject(work.projectSnapshot);
                setWorkbenchStage('plan');
                setActiveTab('workbench');
                showToast(`已载入母带工程《${work.title}》`);
              }}
              onTrashMusicWork={(id) => {
                const target = savedWorks.find((w) => w.id === id);
                if (!target) return;
                setSavedWorks((prev) => prev.filter((w) => w.id !== id));
                setTrashWorks((prev) => [{ ...target, deletedAt: Date.now() }, ...prev]);
                showToast(`已将《${target.title}》移入回收站`);
              }}
              onRestoreMusicWork={(id) => {
                const target = trashWorks.find((w) => w.id === id);
                if (!target) return;
                setTrashWorks((prev) => prev.filter((w) => w.id !== id));
                setSavedWorks((prev) => [{ ...target, deletedAt: undefined }, ...prev]);
                showToast(`已恢复《${target.title}》至母带库`);
              }}
              onEmptyMusicTrash={() => {
                setTrashWorks([]);
                showToast('回收站已清空');
              }}
              onOpenAlbumInHub={(albumId) => {
                if (albumId) {
                  setEditingAlbumId(albumId);
                } else {
                  setActiveTab('hub');
                }
              }}
              onUpdateProfile={(next) => {
                setProfile(next);
                showToast('档案资料已更新');
              }}
              onLoadDraft={handleLoadDraft}
              onDeleteDraft={(id) => {
                setDrafts((prev) => prev.filter((d) => d.id !== id));
                showToast('已移出草稿箱');
              }}
              onDeletePost={(id) => {
                setPosts((prev) => prev.filter((p) => p.id !== id));
                showToast('已从唱片墙下架');
              }}
              onRemixPost={handleRemixStyle}
              onGoToStudio={() => setActiveTab('studio')}
            />
          )}

          {activeTab === 'discover' && (
            <SocialSquareView
              posts={posts}
              playingSongId={playingSongId}
              isPlaying={isPlaying}
              userProfile={profile}
              onTogglePlayPost={(post) => {
                setSelectedSong(post.song);
                void audioEngine.toggle(post.song).then((res) => {
                  if (!res.ok && res.message) showToast(res.message);
                });
              }}
              onToggleLike={handleToggleLike}
              onToggleSave={handleToggleSave}
              onAddComment={handleAddComment}
              onRemixStyle={handleRemixStyle}
              onExtractSongDna={(song) => void handleExtractSongDna(song)}
              onOpenLandingForPost={(post) =>
                setLandingData({
                  song: post.song,
                  config: post.config,
                  palette: post.palette,
                  authorName: post.author.name,
                  caption: post.caption,
                })
              }
              onGoToStudio={() => setActiveTab('studio')}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Global Persistent Master Playback Dock */}
      <GlobalMasterDock
        song={selectedSong}
        isPlaying={isPlaying && playingSongId === selectedSong.id}
        onTogglePlay={() => {
          void audioEngine.toggle(selectedSong).then((res) => {
            if (!res.ok && res.message) showToast(res.message);
          });
        }}
        onOpenPosterStudio={() => setActiveTab('studio')}
        onOpenWorkbench={() => setActiveTab('workbench')}
      />

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--line-subtle)] backdrop-blur-md px-2 py-1.5"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-[10px] transition ${
                  active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <PlatformGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Album Atelier Full-Feature Customization Modal */}
      <AlbumAtelierModal
        open={Boolean(editingAlbum)}
        album={editingAlbum}
        artists={artists}
        currentUiTheme={theme}
        onClose={() => setEditingAlbumId(null)}
        onSaveAlbum={(updated, applyTheme) => {
          setAlbums((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
          if (applyTheme) {
            setTheme(applyTheme);
          }
        }}
        onOpenTrackInWorkbench={handleOpenTrackInWorkbench}
        showToast={showToast}
      />

      {/* Modals */}
      <PublishModal
        open={publishModal.open}
        song={selectedSong}
        previewUrl={publishModal.previewUrl}
        defaultCaption={
          config.lyric.trim()
            ? `${config.lyric.trim()} —— 今晚循环《${selectedSong.title}》。`
            : `今晚正在循环《${selectedSong.title}》，留一张唱片海报。`
        }
        onClose={() => setPublishModal({ open: false, previewUrl: null })}
        onConfirmPublish={handlePublishConfirm}
      />

      <ShareModal
        open={shareModal.open}
        song={selectedSong}
        lyric={config.lyric}
        previewImgUrl={shareModal.previewImgUrl}
        videoBlobUrl={shareModal.videoBlobUrl}
        videoExt={shareModal.videoExt}
        encoderMode={shareModal.encoderMode}
        shareUrl={studioShareUrl}
        onClose={() => setShareModal((prev) => ({ ...prev, open: false }))}
        onSavePng={handleDownloadFromShareModal}
        onPreviewLanding={() => {
          setShareModal((prev) => ({ ...prev, open: false }));
          setLandingData({
            song: selectedSong,
            config,
            palette: activePalette,
            authorName: profile.name,
            caption: config.lyric || `分享一张《${selectedSong.title}》给你`,
          });
        }}
        showToast={showToast}
      />

      <RecognizeModal
        open={recognizeOpen}
        onClose={() => setRecognizeOpen(false)}
        onApplySong={(recognized) => {
          setSongs((prev) => [recognized, ...prev.filter((s) => s.id !== recognized.id)]);
          handleSelectSong(recognized);
          setActiveTab('studio');
          showToast(`已载入识别曲目《${recognized.title}》，可直接做海报或拆解基因`);
        }}
        showToast={showToast}
      />

      <AiVoiceStudioModal
        open={aiVoiceOpen}
        authorName={profile.name}
        onClose={() => setAiVoiceOpen(false)}
        onApplyAiSong={(aiSong, aiLyric) => {
          setSongs((prev) => [aiSong, ...prev.filter((s) => s.id !== aiSong.id)]);
          handleSelectSong(aiSong);
          if (aiLyric) {
            handleUpdateConfig({ lyric: aiLyric, showLyric: true });
          }
          setCreatorProject((prev) => ({
            ...prev,
            referenceSourceNote: `AI 声纹演唱参考源：《${aiSong.title}》（可作为 Flow Sing-to-Song 旋律与声线参考）`,
          }));
          setActiveTab('studio');
          showToast(`已载入 30 秒专属声纹单曲《${aiSong.title}》并同步至制造台参考源`);
        }}
        showToast={showToast}
      />

      {landingData && (
        <SharedLandingView
          song={landingData.song}
          config={landingData.config}
          palette={landingData.palette}
          authorName={landingData.authorName}
          caption={landingData.caption}
          isPlaying={isPlaying && playingSongId === landingData.song.id}
          onToggleAudio={() => {
            void audioEngine.toggle(landingData.song).then((res) => {
              if (!res.ok && res.message) showToast(res.message);
            });
          }}
          onRemixInStudio={() => {
            setSelectedSong(landingData.song);
            setConfig(landingData.config);
            setExtractedPalette(landingData.palette);
            setLandingData(null);
            setActiveTab('studio');
            if (window.location.hash.includes('share=')) {
              window.history.replaceState(null, '', window.location.pathname);
            }
            showToast('已载入同款版式，可继续自由调校');
          }}
          onClose={() => {
            setLandingData(null);
            if (window.location.hash.includes('share=')) {
              window.history.replaceState(null, '', window.location.pathname);
            }
          }}
          showToast={showToast}
        />
      )}

      {/* Subtle Studio Toast */}
      <div
        className={`pointer-events-none fixed bottom-32 md:bottom-20 left-1/2 -translate-x-1/2 z-[60] transition-all duration-300 ${
          toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <div className="px-4 py-2.5 rounded-full bg-[var(--bg-panel)] border border-[var(--accent-border)] text-xs text-[var(--ink-primary)] shadow-2xl flex items-center gap-2.5 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
          <span>{toast.message}</span>
        </div>
      </div>
    </div>
  );
}
