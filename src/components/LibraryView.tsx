import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  Disc3,
  Edit3,
  FileImage,
  FolderSync,
  Heart,
  Layers,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { DraftItem, SocialPost, UserProfile } from '../types';
import type {
  AlbumProject,
  InboxSongFile,
  ProjectCategoryTag,
  ProjectHistoryRecord,
  SavedMusicWork,
} from '../creator/types';

interface LibraryViewProps {
  profile: UserProfile;
  posts: SocialPost[];
  drafts: DraftItem[];
  savedWorks?: SavedMusicWork[];
  trashWorks?: SavedMusicWork[];
  albums?: AlbumProject[];
  inboxFiles?: InboxSongFile[];
  inboxMeta?: {
    loading: boolean;
    dirPath: string;
    dedupedCount: number;
    skippedShortCount: number;
    mode: 'full' | 'all';
  };
  projectHistory?: ProjectHistoryRecord[];
  onRefreshInbox?: (mode?: 'full' | 'all') => void;
  onSendInboxToPoster?: (file: InboxSongFile) => void;
  onSendInboxToWorkbench?: (file: InboxSongFile) => void;
  onLoadHistoryProject?: (rec: ProjectHistoryRecord) => void;
  onDeleteHistoryProject?: (id: string) => void;
  onLoadMusicWork?: (work: SavedMusicWork) => void;
  onTrashMusicWork?: (id: string) => void;
  onRestoreMusicWork?: (id: string) => void;
  onEmptyMusicTrash?: () => void;
  onOpenAlbumInHub?: (albumId: string) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onLoadDraft: (draft: DraftItem) => void;
  onDeleteDraft: (id: string) => void;
  onDeletePost: (id: string) => void;
  onRemixPost: (post: SocialPost) => void;
  onGoToStudio: () => void;
}

type LibSubTab = 'inbox' | 'history' | 'masters' | 'albums' | 'mine' | 'saved' | 'drafts' | 'trash';

export const LibraryView: React.FC<LibraryViewProps> = ({
  profile,
  posts,
  drafts,
  savedWorks = [],
  trashWorks = [],
  albums = [],
  inboxFiles = [],
  inboxMeta,
  projectHistory = [],
  onRefreshInbox,
  onSendInboxToPoster,
  onSendInboxToWorkbench,
  onLoadHistoryProject,
  onDeleteHistoryProject,
  onLoadMusicWork,
  onTrashMusicWork,
  onRestoreMusicWork,
  onEmptyMusicTrash,
  onOpenAlbumInHub,
  onUpdateProfile,
  onLoadDraft,
  onDeleteDraft,
  onDeletePost,
  onRemixPost,
  onGoToStudio,
}) => {
  const [tab, setTab] = useState<LibSubTab>('inbox');
  const [historyCategory, setHistoryCategory] = useState<'all' | ProjectCategoryTag>('all');
  const [historySort, setHistorySort] = useState<'updated-desc' | 'created-desc' | 'created-asc'>('updated-desc');
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [bioInput, setBioInput] = useState(profile.bio);

  // Auto-scan D:\DAVYLAB_Sync\Inbox when opening Vault
  useEffect(() => {
    onRefreshInbox?.(inboxMeta?.mode || 'full');
  }, []);

  const filteredHistory = useMemo(() => {
    const base =
      historyCategory === 'all'
        ? projectHistory
        : projectHistory.filter((item) => item.category === historyCategory);
    return [...base].sort((a, b) => {
      if (historySort === 'created-asc') return a.createdAt - b.createdAt;
      if (historySort === 'created-desc') return b.createdAt - a.createdAt;
      return b.updatedAt - a.updatedAt;
    });
  }, [projectHistory, historyCategory, historySort]);

  const archivedAudioNames = useMemo(
    () => new Set(savedWorks.map((w) => (w.audioFileName || '').toLowerCase()).filter(Boolean)),
    [savedWorks]
  );

  const myPosts = posts.filter((p) => p.isMine);
  const savedPosts = posts.filter((p) => p.savedByMe);
  const totalLikes = myPosts.reduce((sum, p) => sum + p.likes, 0);

  const handleSaveProfile = () => {
    const nextName = nameInput.trim() || profile.name;
    onUpdateProfile({
      ...profile,
      name: nextName,
      bio: bioInput.trim() || profile.bio,
    });
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Collector Profile Header */}
      <div className="hi-fi-stage rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[var(--accent-border)] shrink-0"
          />
          <div className="space-y-1.5 min-w-0">
            {editing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={nameInput}
                  maxLength={18}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="px-3 py-1.5 rounded-lg hi-fi-inset text-sm font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-border)]"
                />
                <input
                  type="text"
                  value={bioInput}
                  maxLength={50}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="block w-full sm:w-72 px-3 py-1.5 rounded-lg hi-fi-inset text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-border)]"
                />
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-2.5">
                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] truncate">
                    {profile.name}
                  </h2>
                  <span className="font-tech text-[11px] text-[var(--ink-muted)]">
                    {profile.handle}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">{profile.bio}</p>
              </>
            )}

            <div className="flex items-center gap-6 pt-1 font-tech text-xs text-[var(--ink-secondary)]">
              <span>
                <strong className="text-[var(--ink-primary)] mr-1">{myPosts.length}</strong>上架
              </span>
              <span>
                <strong className="text-[var(--ink-primary)] mr-1">{savedPosts.length}</strong>收藏
              </span>
              <span>
                <strong className="text-[var(--ink-primary)] mr-1">{drafts.length}</strong>草稿
              </span>
              <span>
                <strong className="text-[var(--accent)] mr-1">{totalLikes}</strong>获赞
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {editing ? (
            <button
              type="button"
              onClick={handleSaveProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold transition"
            >
              <Check className="w-3.5 h-3.5" />
              保存
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(profile.name);
                setBioInput(profile.bio);
                setEditing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--line-strong)] text-xs text-[var(--ink-primary)] transition"
            >
              <Edit3 className="w-3.5 h-3.5 text-[var(--accent)]" />
              编辑档案
            </button>
          )}
          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-xs font-semibold text-[var(--accent-ink)] transition"
          >
            <Plus className="w-3.5 h-3.5" />
            新建唱片海报
          </button>
        </div>
      </div>

      {/* Architectural Sub-tabs */}
      <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-[var(--line-subtle)]">
        {[
          { id: 'inbox' as const, label: `本地完整曲库 (${inboxFiles.length})` },
          { id: 'history' as const, label: `策划历史档案 (${projectHistory.length})` },
          { id: 'masters' as const, label: `原创母带 (${savedWorks.length})` },
          { id: 'albums' as const, label: `概念专辑 (${albums.length})` },
          { id: 'mine' as const, label: `已发唱片墙 (${myPosts.length})` },
          { id: 'saved' as const, label: `收藏灵感 (${savedPosts.length})`, icon: Bookmark },
          { id: 'drafts' as const, label: `海报草稿 (${drafts.length})`, icon: FileImage },
          { id: 'trash' as const, label: `回收站 (${trashWorks.length})`, icon: Trash2 },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative pb-3 text-xs sm:text-sm whitespace-nowrap transition ${
                active
                  ? 'text-[var(--ink-primary)] font-semibold'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {item.label}
              {active && <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[var(--accent)]" />}
            </button>
          );
        })}
      </div>

      {/* Local Full Songs Inbox Tab (Auto-Scan + Deduped + Exclude Posters/Short Clips) */}
      {tab === 'inbox' && (
        <div className="space-y-4">
          <div className="hi-fi-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <div className="font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                <FolderSync className="w-4 h-4 text-[var(--accent)]" />
                <span>自动扫描完整歌曲：{inboxMeta?.dirPath || 'D:\\DAVYLAB_Sync\\Inbox'}</span>
              </div>
              <div className="text-[11px] text-[var(--ink-muted)] font-tech">
                已排除海报图片与非完整短片 {inboxMeta?.skippedShortCount || 0} 项 · 智能去重合并{' '}
                {inboxMeta?.dedupedCount || 0} 项重复文件
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onRefreshInbox?.(inboxMeta?.mode === 'all' ? 'full' : 'all')
                }
                className="px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                {inboxMeta?.mode === 'all' ? '当前：含短版（切回仅完整曲）' : '仅显示完整歌曲'}
              </button>
              <button
                type="button"
                disabled={inboxMeta?.loading}
                onClick={() => onRefreshInbox?.(inboxMeta?.mode || 'full')}
                className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)]"
              >
                <FolderSync className={`w-3.5 h-3.5 ${inboxMeta?.loading ? 'animate-spin' : ''}`} />
                <span>立即重扫</span>
              </button>
            </div>
          </div>

          {inboxFiles.length === 0 ? (
            <EmptyState
              title="本地 Inbox 暂无完整歌曲"
              desc="将 Flow Music 下载的完整 MP3/WAV 放入 D:\DAVYLAB_Sync\Inbox，系统会自动过滤海报/短片段并去重入库。"
              cta="重新扫描"
              onCta={() => onRefreshInbox?.('full')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inboxFiles.map((file) => {
                const isArchived = archivedAudioNames.has(file.name.toLowerCase());
                const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
                return (
                  <div key={file.fingerprint + file.name} className="hi-fi-panel rounded-2xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-tech text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                            完整曲 · {sizeMb} MB
                          </span>
                          {isArchived && (
                            <span className="font-tech text-[9px] px-1.5 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--meter-ok)]">
                              已归档
                            </span>
                          )}
                        </div>
                        <h3
                          className="font-editorial text-sm font-semibold text-[var(--ink-primary)] truncate mt-1"
                          title={file.name}
                        >
                          {file.title}
                        </h3>
                        <div className="font-tech text-[10px] text-[var(--ink-muted)] mt-0.5">
                          {new Date(file.mtimeMs).toLocaleString('zh-CN')}
                        </div>
                      </div>
                      <Disc3 className="w-4 h-4 text-[var(--accent)] shrink-0 opacity-75" />
                    </div>
                    <audio controls src={file.url} className="w-full h-8" />
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--line-subtle)]">
                      <button
                        type="button"
                        onClick={() => onSendInboxToPoster?.(file)}
                        className="tactile-key py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)] inline-flex items-center justify-center gap-1"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        <span>做动态海报</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSendInboxToWorkbench?.(file)}
                        className="tactile-key py-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-inset)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-primary)] inline-flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3 h-3 text-[var(--accent)]" />
                        <span>进制造台/MV</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Song Planning History Archive Tab (Sorted by Time & Filtered by Type) */}
      {tab === 'history' && (
        <div className="space-y-4">
          <div className="hi-fi-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: '全部类型' },
                { id: 'single' as const, label: '独立单曲' },
                { id: 'album-track' as const, label: '专辑曲目' },
                { id: 'dna-remix' as const, label: '热歌基因拆解' },
                { id: 'instrumental' as const, label: '纯音乐' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setHistoryCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] transition ${
                    historyCategory === cat.id
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
              <select
                value={historySort}
                onChange={(e) =>
                  setHistorySort(e.target.value as 'updated-desc' | 'created-desc' | 'created-asc')
                }
                className="px-2.5 py-1 rounded-lg border border-[var(--line-strong)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
              >
                <option value="updated-desc">按最近编辑（新 → 旧）</option>
                <option value="created-desc">按立项时间（新 → 旧）</option>
                <option value="created-asc">按立项时间（旧 → 新）</option>
              </select>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <EmptyState
              title="暂无匹配的歌曲策划历史档案"
              desc="凡进入「音乐制造台」的曲目都会自动建立历史档案，按时间与类型归类沉淀。"
              cta="前往制造台立项"
              onCta={onGoToStudio}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredHistory.map((rec) => (
                <div key={rec.id} className="hi-fi-panel rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-tech text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                          {rec.category === 'album-track'
                            ? '专辑曲目'
                            : rec.category === 'dna-remix'
                              ? '热歌拆解'
                              : rec.category === 'instrumental'
                                ? '纯音乐'
                                : '独立单曲'}
                        </span>
                        <span className="font-tech text-[9px] text-[var(--ink-muted)]">
                          {rec.genreLabel}
                        </span>
                      </div>
                      <h3 className="font-editorial text-base font-semibold text-[var(--ink-primary)] truncate mt-1">
                        《{rec.title}》
                      </h3>
                      <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                        {rec.artistName} {rec.albumTitle ? `· ${rec.albumTitle}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="font-tech text-[10px] text-[var(--ink-muted)] space-y-0.5">
                    <div>立项：{new Date(rec.createdAt).toLocaleString('zh-CN')}</div>
                    <div>更新：{new Date(rec.updatedAt).toLocaleString('zh-CN')}</div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--line-subtle)]">
                    <button
                      type="button"
                      onClick={() => onLoadHistoryProject?.(rec)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[11px] font-semibold"
                    >
                      恢复到制造台继续编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHistoryProject?.(rec.id)}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--heart)]"
                      title="删除此历史档案"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Original Music Masters Tab */}
      {tab === 'masters' &&
        (savedWorks.length === 0 ? (
          <EmptyState
            title="原创母带库为空"
            desc="在「制造台」完成 Flow 作曲选曲并点击「归档母带到资产库」，所有词曲、评分与 MV 分镜都将沉淀于此。"
            cta="前往制作"
            onCta={onGoToStudio}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedWorks.map((work) => (
              <div key={work.id} className="hi-fi-panel rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-tech text-[10px] text-[var(--accent)] uppercase">
                      {work.recipeName} · {work.avgScore ? `${work.avgScore}★` : 'MASTER'}
                    </div>
                    <h3 className="font-editorial text-base font-semibold text-[var(--ink-primary)] truncate mt-0.5">
                      《{work.title}》
                    </h3>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">
                      {work.fullCredit}
                    </div>
                  </div>
                  <Disc3 className="w-5 h-5 text-[var(--accent)] shrink-0 opacity-75" />
                </div>
                {work.audioUrl && (
                  <audio controls src={work.audioUrl} className="w-full h-8" />
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[var(--line-subtle)]">
                  <button
                    type="button"
                    onClick={() => onLoadMusicWork?.(work)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[11px] font-semibold text-[var(--accent)]"
                  >
                    载入制造台继续制片
                  </button>
                  <button
                    type="button"
                    onClick={() => onTrashMusicWork?.(work.id)}
                    className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--heart)]"
                    title="移入回收站"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {/* Concept Albums Tab */}
      {tab === 'albums' &&
        (albums.length === 0 ? (
          <EmptyState
            title="暂无概念专辑企划"
            desc="在「趋势总控」一键规划 4～10 首概念专辑，整张专辑的曲序与视觉母版将统一归档于此。"
            cta="前往总控台建专辑"
            onCta={() => onOpenAlbumInHub?.('')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {albums.map((alb) => (
              <div key={alb.id} className="hi-fi-panel rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-tech text-[10px] text-[var(--accent)] uppercase tracking-wider">
                      {alb.subtitle} · {alb.tracks.length} TRACKS
                    </div>
                    <h3 className="font-editorial text-lg font-semibold text-[var(--ink-primary)] mt-0.5">
                      {alb.title}
                    </h3>
                  </div>
                  <Layers className="w-4 h-4 text-[var(--accent)] shrink-0" />
                </div>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{alb.concept}</p>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  视觉母版：{alb.visualStyleNote}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--line-subtle)]">
                  <span className="font-tech text-[10px] text-[var(--ink-muted)]">
                    预算 ~{alb.budgetCredits} Credits
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAlbumInHub?.(alb.id)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)]"
                  >
                    精编专辑全要素
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {/* Trash Tab */}
      {tab === 'trash' &&
        (trashWorks.length === 0 ? (
          <EmptyState
            title="回收站为空"
            desc="移出母带库的作品会暂存在这里，支持随时恢复或一键清空。"
            cta="返回母带库"
            onCta={() => setTab('masters')}
          />
        ) : (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onEmptyMusicTrash}
                className="px-3 py-1.5 rounded-lg border border-[var(--line-strong)] text-xs text-[var(--heart)]"
              >
                清空回收站
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trashWorks.map((item) => (
                <div key={item.id} className="hi-fi-panel rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                      《{item.title}》
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">{item.fullCredit}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreMusicWork?.(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] text-[var(--accent)] shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    恢复
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}

      {/* Tab Content */}
      {tab === 'mine' &&
        (myPosts.length === 0 ? (
          <EmptyState
            title="唱片架还没有你的作品"
            desc="去「制片室」压制一张唱片海报，上架到唱片墙与同频乐迷分享。"
            cta="前往制片室"
            onCta={onGoToStudio}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {myPosts.map((post) => (
              <div key={post.id} className="hi-fi-panel rounded-2xl overflow-hidden">
                <div className="aspect-[3/4] bg-[var(--bg-inset)] overflow-hidden">
                  <img
                    src={post.thumbnailUrl || post.song.cover}
                    alt={post.song.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-editorial text-sm font-semibold text-[var(--ink-primary)] truncate">
                      《{post.song.title}》
                    </div>
                    <div className="font-tech text-[11px] text-[var(--ink-secondary)] flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3 text-[var(--heart)]" /> {post.likes}
                      </span>
                      <span className="truncate">{post.tags.map((t) => `#${t}`).join(' ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRemixPost(post)}
                      className="p-2 rounded-lg border border-[var(--line-subtle)] hover:border-[var(--accent-border)] text-[var(--ink-primary)] transition"
                      title="重新编辑"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      className="p-2 rounded-lg border border-[var(--heart)]/35 hover:bg-[var(--heart)]/12 text-[var(--heart)] transition"
                      title="下架删除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'saved' &&
        (savedPosts.length === 0 ? (
          <EmptyState
            title="还没有收藏任何唱片海报"
            desc="在「唱片墙」遇到喜欢的构图或色调，点击书签即可收入这里。"
            cta="前往制片室"
            onCta={onGoToStudio}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedPosts.map((post) => (
              <div key={post.id} className="hi-fi-panel rounded-2xl overflow-hidden">
                <div className="aspect-[3/4] bg-[var(--bg-inset)] overflow-hidden">
                  <img
                    src={post.thumbnailUrl || post.song.cover}
                    alt={post.song.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-editorial text-sm font-semibold text-[var(--ink-primary)] truncate">
                      《{post.song.title}》
                    </div>
                    <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                      by {post.author.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemixPost(post)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--accent-border)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-xs font-medium transition shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                    做同款
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'drafts' &&
        (drafts.length === 0 ? (
          <EmptyState
            title="草稿箱是空的"
            desc="在「制片室」点击「存草稿」，随时保留你调好的版式与配色。"
            cta="去创作海报"
            onCta={onGoToStudio}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {drafts.map((d) => (
              <div key={d.id} className="hi-fi-panel rounded-2xl overflow-hidden">
                <div className="aspect-[3/4] bg-[var(--bg-inset)] overflow-hidden">
                  <img
                    src={d.thumbnailUrl || d.song.cover}
                    alt={d.song.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-editorial text-sm font-semibold text-[var(--ink-primary)] truncate">
                      《{d.song.title}》
                    </div>
                    <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                      {d.song.artist}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadDraft(d)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold transition"
                    >
                      继续调校
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(d.id)}
                      className="p-2 rounded-lg border border-[var(--heart)]/35 hover:bg-[var(--heart)]/12 text-[var(--heart)] transition"
                      title="删除草稿"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
};

const EmptyState: React.FC<{
  title: string;
  desc: string;
  cta: string;
  onCta: () => void;
}> = ({ title, desc, cta, onCta }) => (
  <div className="hi-fi-panel rounded-2xl py-16 px-6 text-center space-y-3">
    <div className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">{title}</div>
    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] max-w-md mx-auto">{desc}</p>
    <div className="pt-2">
      <button
        type="button"
        onClick={onCta}
        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-xs font-semibold text-[var(--btn-primary-ink)] transition"
      >
        <Plus className="w-3.5 h-3.5" />
        {cta}
      </button>
    </div>
  </div>
);
