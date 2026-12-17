import React, { useMemo, useState } from 'react';
import {
  AudioWaveform,
  Copy,
  Disc3,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  Lock,
  Mic2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Wand2,
} from 'lucide-react';
import {
  callCreatorAi,
  convertArtistVoiceOnServer,
  type AiArtistPersonaResult,
} from './aiClient';
import { buildArtistCharacterSheetPrompt } from './presets';
import { loadAiSettings } from './storage';
import type {
  AlbumProject,
  ArtistGender,
  ArtistTrackLane,
  SavedMusicWork,
  VirtualArtist,
} from './types';

interface ArtistRosterViewProps {
  artists: VirtualArtist[];
  onChangeArtists: (next: VirtualArtist[]) => void;
  albums: AlbumProject[];
  savedWorks: SavedMusicWork[];
  onLaunchSingleForArtist: (artist: VirtualArtist) => void;
  onLaunchAlbumForArtist: (artist: VirtualArtist) => void;
  showToast: (msg: string) => void;
}

const LANE_FILTERS: { id: 'all' | ArtistTrackLane; label: string }[] = [
  { id: 'all', label: '全部签约艺人' },
  { id: 'mandopop-craft', label: '华语品质唱作' },
  { id: 'global-superstar', label: '欧美流行巨星' },
  { id: 'viral-hit', label: '网络高转发热歌' },
];

const LANE_LABELS: Record<ArtistTrackLane, string> = {
  'mandopop-craft': '华语品质唱作',
  'global-superstar': '欧美流行巨星 · 全球打榜',
  'viral-hit': '网络热歌 · 高转发流量体',
};

const GENDER_LABELS: Record<ArtistGender, string> = {
  male: '男歌手',
  female: '女歌手',
  androgynous: '中性 / 双面风格',
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const mime = mimeMatch ? mimeMatch[1] : 'audio/wav';
  const bin = atob(b64 || '');
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

export const ArtistRosterView: React.FC<ArtistRosterViewProps> = ({
  artists,
  onChangeArtists,
  albums,
  savedWorks,
  onLaunchSingleForArtist,
  onLaunchAlbumForArtist,
  showToast,
}) => {
  const [laneFilter, setLaneFilter] = useState<'all' | ArtistTrackLane>('all');
  const [selectedId, setSelectedId] = useState<string>(() => artists[0]?.id || '');
  const [aiPolishing, setAiPolishing] = useState(false);

  // Digital Human Fixed Voice Conversion Test Console (Seed-VC)
  const [sourceTrackFile, setSourceTrackFile] = useState<File | null>(null);
  const [convertingVoice, setConvertingVoice] = useState(false);
  const [convertedAudioUrl, setConvertedAudioUrl] = useState<string | null>(null);

  const filteredArtists = useMemo(
    () =>
      laneFilter === 'all' ? artists : artists.filter((a) => a.lane === laneFilter),
    [artists, laneFilter]
  );

  const activeArtist = useMemo(
    () => artists.find((a) => a.id === selectedId) || filteredArtists[0] || artists[0] || null,
    [artists, filteredArtists, selectedId]
  );

  const artistAlbums = useMemo(
    () => (activeArtist ? albums.filter((a) => a.artistId === activeArtist.id) : []),
    [albums, activeArtist]
  );

  const artistWorks = useMemo(
    () =>
      activeArtist
        ? savedWorks.filter(
            (w) =>
              w.projectSnapshot.artistId === activeArtist.id ||
              w.customArtist === activeArtist.stageName
          )
        : [],
    [savedWorks, activeArtist]
  );

  const updateActiveArtist = (patch: Partial<VirtualArtist>) => {
    if (!activeArtist) return;
    onChangeArtists(
      artists.map((a) =>
        a.id === activeArtist.id ? { ...a, ...patch, updatedAt: Date.now() } : a
      )
    );
  };

  const handleCreateNewArtist = () => {
    const idx = artists.length + 1;
    const code = `DL-CHAR-${String(idx).padStart(3, '0')}`;
    const fresh: VirtualArtist = {
      id: `artist_${Date.now()}`,
      stageName: `新签约艺人 ${idx}`,
      englishName: `ARTIST ${idx}`,
      lane: laneFilter === 'all' ? 'mandopop-craft' : laneFilter,
      laneLabel: LANE_LABELS[laneFilter === 'all' ? 'mandopop-craft' : laneFilter],
      gender: 'female',
      ageVibe: '24岁 · 辨识度独立流行气质',
      stageBio: 'DAVYLAB 新锐签约 AI 歌手，主打高辨识度个人声纹与跨曲风唱片企划。',
      signatureGenres: ['现代流行', '都市 R&B', '氛围抒情'],
      appearanceSummaryZh: '清晰五官轮廓，高级极简深色剪裁大衣，35mm 电影胶片自然光影质感。',
      englishAppearanceLock:
        'Consistent 24-year-old recording artist, clean expressive facial features, signature tailored minimalist coat, natural skin texture, authentic 35mm film grain portrait for Flow Ingredients lock',
      wardrobeSignature: '极简剪裁风衣 / 哑光金属饰品',
      avatarDataUrl: artists[0]?.avatarDataUrl || '',
      voiceSummaryZh: '极具辨识度的温润中音，主歌贴耳细腻、副歌情绪爆发稳健且收放自如。',
      englishVoiceDna:
        'Consistent signature studio vocal, expressive intimate verse delivery with resonant controlled chorus lift, clean 48kHz close-mic timbre, zero voice drift',
      consistencyCode: code,
      debutDate: new Date().toISOString().slice(0, 7),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    onChangeArtists([fresh, ...artists]);
    setSelectedId(fresh.id);
    showToast(`已签约新 AI 歌手《${fresh.stageName}》，请自定义姓名、外形与声纹锁`);
  };

  const handleDeleteArtist = (id: string) => {
    if (artists.length <= 1) {
      showToast('至少保留 1 位签约艺人');
      return;
    }
    const next = artists.filter((a) => a.id !== id);
    onChangeArtists(next);
    setSelectedId(next[0].id);
    showToast('已解约并移除该艺人档案');
  };

  const handleUploadAvatar = async (file: File | null) => {
    if (!file || !activeArtist) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      updateActiveArtist({ avatarDataUrl: dataUrl });
      showToast(`已锁定《${activeArtist.stageName}》固定数字人定妆照`);
    } catch {
      showToast('图片读取失败');
    }
  };

  const handleUploadVoiceSample = async (file: File | null) => {
    if (!file || !activeArtist) return;
    if (file.size > 6 * 1024 * 1024) {
      showToast('建议上传 10~30 秒、6MB 以内的纯净人声参考音频（WAV/MP3）');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      updateActiveArtist({ voiceSampleName: file.name, voiceSampleDataUrl: dataUrl });
      showToast(`已为《${activeArtist.stageName}》绑定固定声纹基准样本`);
    } catch {
      showToast('音频读取失败');
    }
  };

  const handleAiPolishPersona = async () => {
    if (!activeArtist) return;
    const settings = loadAiSettings();
    if (settings.provider === 'local') {
      showToast('当前为本地模式，请在制造台右上角配置 Gemini/DeepSeek 以启用 AI 人设精修');
      return;
    }
    setAiPolishing(true);
    try {
      const res = await callCreatorAi<AiArtistPersonaResult>('artist-persona', settings, {
        stageName: activeArtist.stageName,
        lane: activeArtist.laneLabel,
        gender: GENDER_LABELS[activeArtist.gender],
        ageVibe: activeArtist.ageVibe,
        currentGenres: activeArtist.signatureGenres,
        appearanceHint: activeArtist.appearanceSummaryZh,
        voiceHint: activeArtist.voiceSummaryZh,
      });
      if (!res.ok) {
        showToast(res.error);
        return;
      }
      const d = res.data;
      updateActiveArtist({
        stageBio: d.stageBio || activeArtist.stageBio,
        signatureGenres: d.signatureGenres?.length ? d.signatureGenres : activeArtist.signatureGenres,
        appearanceSummaryZh: d.appearanceSummaryZh || activeArtist.appearanceSummaryZh,
        englishAppearanceLock: d.englishAppearanceLock || activeArtist.englishAppearanceLock,
        voiceSummaryZh: d.voiceSummaryZh || activeArtist.voiceSummaryZh,
        englishVoiceDna: d.englishVoiceDna || activeArtist.englishVoiceDna,
      });
      showToast(`已由 ${res.engineLabel} 升级《${activeArtist.stageName}》的角色锁与声纹锁`);
    } finally {
      setAiPolishing(false);
    }
  };

  const handleRunFixedVoiceConvert = async () => {
    if (!activeArtist) return;
    if (!activeArtist.voiceSampleDataUrl) {
      showToast('请先在上方为该歌手上传 10~30 秒固定声纹基准干声样本');
      return;
    }
    if (!sourceTrackFile) {
      showToast('请先选择待转换的 Flow 出曲或人声干声音频');
      return;
    }
    setConvertingVoice(true);
    setConvertedAudioUrl(null);
    try {
      const voiceBlob = dataUrlToBlob(activeArtist.voiceSampleDataUrl);
      const res = await convertArtistVoiceOnServer(
        sourceTrackFile,
        voiceBlob,
        sourceTrackFile.name,
        activeArtist.voiceSampleName || 'voice_ref.wav'
      );
      if (!res.configured) {
        showToast(res.error || '未配置 Seed-VC 声纹克隆服务，请先使用 Flow 固定声纹 DNA');
        return;
      }
      if (!res.ok || !res.audioUrl) {
        showToast(res.error || '固定声纹转换失败');
        return;
      }
      setConvertedAudioUrl(res.audioUrl);
      showToast(`已完成《${activeArtist.stageName}》专属固定声纹演唱转换`);
    } finally {
      setConvertingVoice(false);
    }
  };

  const handleCopyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      showToast('复制失败，请手动复制');
    }
  };

  const characterSheetPrompt = useMemo(
    () => (activeArtist ? buildArtistCharacterSheetPrompt(activeArtist) : ''),
    [activeArtist]
  );

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="hi-fi-stage rounded-2xl p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="font-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
            02 · DAVYLAB TALENT AGENCY · DIGITAL HUMAN ROSTER
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)] mt-1">
            AI 明星经纪部 · 固定角色与固定声纹控制台
          </h1>
        </div>

        <button
          type="button"
          onClick={handleCreateNewArtist}
          className="tactile-key inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>签约新 AI 歌手</span>
        </button>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 4 cols: Artist Roster List */}
        <section className="xl:col-span-4 hi-fi-panel rounded-2xl p-4 space-y-3.5">
          <div className="flex flex-wrap gap-1.5 pb-2.5 border-b border-[var(--line-subtle)]">
            {LANE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLaneFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] transition ${
                  laneFilter === f.id
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredArtists.map((artist) => {
              const active = activeArtist?.id === artist.id;
              const albumCount = albums.filter((a) => a.artistId === artist.id).length;
              return (
                <div
                  key={artist.id}
                  onClick={() => setSelectedId(artist.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition flex items-center gap-3 ${
                    active
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                      : 'border-[var(--line-subtle)] bg-[var(--bg-inset)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <img
                    src={artist.avatarDataUrl}
                    alt={artist.stageName}
                    className="w-12 h-12 rounded-xl object-cover border border-[var(--line-strong)] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-editorial text-sm font-semibold text-[var(--ink-primary)] truncate">
                        {artist.stageName}
                      </span>
                      <span className="font-tech text-[9px] text-[var(--accent)] shrink-0">
                        {artist.consistencyCode}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--ink-secondary)] truncate mt-0.5">
                      {artist.laneLabel} · {GENDER_LABELS[artist.gender]}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-tech text-[var(--ink-muted)]">
                      <span>{albumCount} 专辑</span>
                      <span>·</span>
                      <span>{artist.voiceSampleDataUrl ? '声纹样本已绑' : 'DNA 锁定'}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 8 cols: Active Artist Identity & Consistency Console */}
        {activeArtist && (
          <section className="xl:col-span-8 space-y-5">
            {/* Identity Header & Quick Launch */}
            <div className="hi-fi-panel rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
                <div className="flex items-start gap-4 min-w-0">
                  <label className="relative group cursor-pointer shrink-0">
                    <img
                      src={activeArtist.avatarDataUrl}
                      alt={activeArtist.stageName}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-[var(--accent-border)]"
                    />
                    <span className="absolute inset-0 rounded-2xl bg-black/55 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-[10px] text-white gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      <span>上传定妆照</span>
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => void handleUploadAvatar(e.target.files?.[0] || null)}
                    />
                  </label>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-tech text-[10px] px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] font-semibold inline-flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" />
                        {activeArtist.consistencyCode}
                      </span>
                      <span className="font-tech text-[10px] text-[var(--ink-muted)]">
                        DEBUT {activeArtist.debutDate} · PRODUCED BY DAVYLAB
                      </span>
                    </div>
                    <h2 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
                      {activeArtist.stageName}{' '}
                      <span className="font-tech text-xs text-[var(--ink-muted)] font-normal ml-1">
                        {activeArtist.englishName}
                      </span>
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed max-w-xl">
                      {activeArtist.stageBio}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLaunchSingleForArtist(activeArtist)}
                    className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-xs font-semibold"
                  >
                    <Disc3 className="w-3.5 h-3.5" />
                    <span>为 TA 出单曲</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchAlbumForArtist(activeArtist)}
                    className="tactile-key inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>为 TA 发专辑/EP</span>
                  </button>
                </div>
              </div>

              {/* Editable Core Identity Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[var(--line-subtle)]">
                <label className="space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">自定义艺名</span>
                  <input
                    type="text"
                    value={activeArtist.stageName}
                    onChange={(e) => updateActiveArtist({ stageName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">英文艺名 / 国际署名</span>
                  <input
                    type="text"
                    value={activeArtist.englishName}
                    onChange={(e) => updateActiveArtist({ englishName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] font-tech text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">固定性别</span>
                  <select
                    value={activeArtist.gender}
                    onChange={(e) =>
                      updateActiveArtist({ gender: e.target.value as ArtistGender })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  >
                    <option value="male">男歌手</option>
                    <option value="female">女歌手</option>
                    <option value="androgynous">中性 / 双面风格</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">主攻赛道</span>
                  <select
                    value={activeArtist.lane}
                    onChange={(e) => {
                      const nextLane = e.target.value as ArtistTrackLane;
                      updateActiveArtist({ lane: nextLane, laneLabel: LANE_LABELS[nextLane] });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  >
                    <option value="mandopop-craft">华语品质唱作</option>
                    <option value="global-superstar">欧美流行巨星</option>
                    <option value="viral-hit">网络高转发热歌</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={aiPolishing}
                  onClick={() => void handleAiPolishPersona()}
                  className="tactile-key inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent)] disabled:opacity-50"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{aiPolishing ? 'AI 精修角色与声纹锁...' : 'AI 协助升级人设与双锁词（去真名防拦截）'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteArtist(activeArtist.id)}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)] hover:text-[var(--heart)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>解约移除</span>
                </button>
              </div>
            </div>

            {/* Dual Consistency Lock Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* LOCK 1: Fixed Character / Appearance Lock */}
              <div className="hi-fi-panel rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-subtle)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                    <UserCheck className="w-4 h-4 text-[var(--accent)]" />
                    <span>角色一致性锁 · 外貌与穿搭宪法</span>
                  </div>
                  <span className="font-tech text-[9px] text-[var(--meter-ok)]">INGREDIENT #1</span>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">固定长相与气质（中文设定）</span>
                  <textarea
                    rows={2}
                    value={activeArtist.appearanceSummaryZh}
                    onChange={(e) => updateActiveArtist({ appearanceSummaryZh: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">标志性穿搭外形</span>
                  <input
                    type="text"
                    value={activeArtist.wardrobeSignature}
                    onChange={(e) => updateActiveArtist({ wardrobeSignature: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">
                    Flow Veo 固定英文角色锁词（自动注入该艺人所有海报、宣传片与 MV）
                  </span>
                  <textarea
                    rows={4}
                    value={activeArtist.englishAppearanceLock}
                    onChange={(e) => updateActiveArtist({ englishAppearanceLock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] font-mono text-[11px] leading-relaxed text-[var(--ink-primary)]"
                  />
                </label>

                <div className="p-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[var(--ink-primary)] inline-flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                      数字人三视图 + 定妆照母版 Prompt
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          characterSheetPrompt,
                          '已复制数字人三视图母版 Prompt，可发给 Flow / Imagen 生成固定定妆照'
                        )
                      }
                      className="text-[var(--accent)] font-semibold inline-flex items-center gap-1 hover:underline"
                    >
                      <Copy className="w-3 h-3" /> 复制
                    </button>
                  </div>
                  <p className="text-[10px] text-[var(--ink-muted)] leading-relaxed">
                    首次出道时用此 Prompt 生成三视图与正面定妆照，上传到左上角头像并在 Flow 中存为 Ingredient，后续整张专辑 MV 100% 不换脸。
                  </p>
                </div>
              </div>

              {/* LOCK 2: Fixed Voice Identity Lock + Seed-VC Singing Converter */}
              <div className="hi-fi-panel rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-subtle)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                    <AudioWaveform className="w-4 h-4 text-[var(--accent)]" />
                    <span>声纹一致性锁 · 固定声线演唱引擎</span>
                  </div>
                  <span className="font-tech text-[9px] text-[var(--meter-ok)]">VOICE LOCK</span>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">固定声线特质（中文设定）</span>
                  <textarea
                    rows={2}
                    value={activeArtist.voiceSummaryZh}
                    onChange={(e) => updateActiveArtist({ voiceSummaryZh: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] text-xs text-[var(--ink-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] text-[var(--ink-secondary)]">
                    Flow Music 固定英文声纹 DNA（跨全专不同曲风锁定同一主唱音色）
                  </span>
                  <textarea
                    rows={3}
                    value={activeArtist.englishVoiceDna}
                    onChange={(e) => updateActiveArtist({ englishVoiceDna: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] font-mono text-[11px] leading-relaxed text-[var(--ink-primary)]"
                  />
                </label>

                {/* Master Reference Sample Upload + Seed-VC Converter */}
                <div className="p-3.5 rounded-xl border border-[var(--line-strong)] bg-[var(--bg-inset)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                      <Mic2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>基准干声样本 & Seed-VC 固定声纹换声</span>
                    </div>
                    <label className="px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[10px] font-semibold text-[var(--accent)] cursor-pointer shrink-0">
                      {activeArtist.voiceSampleName ? '更换样本' : '上传 15s 声纹样本'}
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => void handleUploadVoiceSample(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>

                  {activeArtist.voiceSampleDataUrl ? (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-tech text-[var(--meter-ok)] truncate">
                        已绑定基准声纹：{activeArtist.voiceSampleName}
                      </div>
                      <audio controls src={activeArtist.voiceSampleDataUrl} className="w-full h-8" />
                    </div>
                  ) : (
                    <p className="text-[10px] text-[var(--ink-muted)] leading-relaxed">
                      上传 1 段 10–30 秒清晰人声作为该明星的「终身声纹母本」。搭配 Flow Music 导出的 Vocals 分轨，即可用 Seed-VC 把每一首新歌统一换成 TA 的专属声线。
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--line-subtle)]">
                    <label className="px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer truncate max-w-[200px]">
                      {sourceTrackFile ? sourceTrackFile.name : '选择待换声歌曲/人声轨...'}
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => setSourceTrackFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    <button
                      type="button"
                      disabled={convertingVoice}
                      onClick={() => void handleRunFixedVoiceConvert()}
                      className="tactile-key px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] text-[11px] font-semibold disabled:opacity-50 inline-flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{convertingVoice ? '声纹转换中...' : '执行固定声纹演唱'}</span>
                    </button>
                  </div>

                  {convertedAudioUrl && (
                    <div className="pt-2 space-y-1">
                      <div className="text-[10px] font-semibold text-[var(--meter-ok)]">
                        已生成《{activeArtist.stageName}》固定声纹演唱音频：
                      </div>
                      <audio controls src={convertedAudioUrl} className="w-full h-8" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Artist Catalog: Released / In-Production Albums & Singles */}
            <div className="hi-fi-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                  <Layers className="w-4 h-4 text-[var(--accent)]" />
                  <span>
                    《{activeArtist.stageName}》名下作品目录（{artistAlbums.length} 张专辑 · {artistWorks.length} 首母带）
                  </span>
                </div>
                <span className="font-tech text-[10px] text-[var(--ink-muted)] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[var(--meter-ok)]" />
                  全专一致身份归档
                </span>
              </div>

              {artistAlbums.length === 0 && artistWorks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--line-strong)] bg-[var(--bg-inset)] p-4 text-center text-xs text-[var(--ink-muted)]">
                  尚未为《{activeArtist.stageName}》发行作品，点击上方「为 TA 出单曲」或「为 TA 发专辑/EP」开启星途。
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {artistAlbums.map((alb) => (
                    <div
                      key={alb.id}
                      className="p-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-1"
                    >
                      <div className="font-tech text-[9px] text-[var(--accent)] uppercase">
                        ALBUM · {alb.tracks.length} TRACKS
                      </div>
                      <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                        {alb.title}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] line-clamp-1">
                        {alb.concept}
                      </div>
                    </div>
                  ))}
                  {artistWorks.slice(0, 4).map((w) => (
                    <div
                      key={w.id}
                      className="p-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-1"
                    >
                      <div className="font-tech text-[9px] text-[var(--ink-muted)] uppercase">
                        MASTER SINGLE · {w.recipeName}
                      </div>
                      <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                        《{w.title}》
                      </div>
                      <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                        {w.fullCredit}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
