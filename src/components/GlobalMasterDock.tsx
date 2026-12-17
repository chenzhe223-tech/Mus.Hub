import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Disc3,
  Pause,
  Play,
  Repeat,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { Song } from '../types';
import { audioEngine } from '../utils/audioEngine';

export type PlayerSkinId = 'console' | 'capsule' | 'turntable';

const PLAYER_SKIN_KEY = 'sonic_player_skin_v1';

const SKIN_OPTIONS: { id: PlayerSkinId; code: string; label: string }[] = [
  { id: 'console', code: '01', label: '母带台' },
  { id: 'capsule', code: '02', label: '悬浮胶囊' },
  { id: 'turntable', code: '03', label: '黑胶舞台' },
];

function loadPlayerSkin(): PlayerSkinId {
  try {
    const raw = localStorage.getItem(PLAYER_SKIN_KEY);
    if (raw === 'console' || raw === 'capsule' || raw === 'turntable') return raw;
    return 'console';
  } catch {
    return 'console';
  }
}

interface GlobalMasterDockProps {
  song: Song;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onOpenPosterStudio: () => void;
  onOpenWorkbench: () => void;
}

export const GlobalMasterDock: React.FC<GlobalMasterDockProps> = ({
  song,
  isPlaying,
  onTogglePlay,
  onOpenPosterStudio,
  onOpenWorkbench,
}) => {
  const [skin, setSkin] = useState<PlayerSkinId>(() => loadPlayerSkin());
  const [turntableCollapsed, setTurntableCollapsed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timeLabel, setTimeLabel] = useState('00:00');
  const [bars, setBars] = useState<number[]>(() => new Array(22).fill(0.18));
  const [loopOn, setLoopOn] = useState(() => audioEngine.isLoopEnabled());

  const handleSelectSkin = (next: PlayerSkinId) => {
    setSkin(next);
    if (next === 'turntable') setTurntableCollapsed(false);
    try {
      localStorage.setItem(PLAYER_SKIN_KEY, next);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    let rafId = 0;
    let lastTick = 0;

    const tick = (now: number) => {
      if (now - lastTick >= 80) {
        lastTick = now;
        const p = audioEngine.getPlaybackProgress(song.duration);
        setProgress(p.progress);
        setTimeLabel(p.currentLabel);
        setBars(audioEngine.getFrequencyBars(22, now / 1000, true));
      }
      if (isPlaying) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const initial = audioEngine.getPlaybackProgress(song.duration);
    setProgress(initial.progress);
    setTimeLabel(initial.currentLabel);
    setBars(audioEngine.getFrequencyBars(22, performance.now() / 1000, isPlaying));

    if (isPlaying) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, song.id, song.duration]);

  const handleSeek = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / Math.max(1, rect.width);
    audioEngine.seekRatio(ratio);
    setProgress(Math.min(1, Math.max(0, ratio)));
  };

  const handleToggleLoop = () => {
    const next = !loopOn;
    setLoopOn(next);
    audioEngine.setLoopEnabled(next);
  };

  const renderSkinSwitcher = (compact = false) => (
    <div
      className="inline-flex items-center p-0.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-inset)] shrink-0"
      role="group"
      aria-label="切换播放器外观"
    >
      {SKIN_OPTIONS.map((opt) => {
        const active = skin === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => handleSelectSkin(opt.id)}
            title={`播放器样式 ${opt.code} · ${opt.label}`}
            className={`px-2 py-1 rounded-md font-tech text-[10px] transition ${
              active
                ? 'bg-[var(--bg-panel)] text-[var(--accent)] font-semibold shadow-sm'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {compact ? opt.code : `${opt.code} ${opt.label}`}
          </button>
        );
      })}
    </div>
  );

  // =========================================================================
  // UI 3: TURNTABLE STAGE — 沉浸式黑胶唱片机悬浮舞台（可折叠）
  // =========================================================================
  if (skin === 'turntable') {
    if (turntableCollapsed) {
      return (
        <div className="fixed bottom-[66px] md:bottom-4 right-3 sm:right-6 z-40">
          <div
            className="rounded-full border border-[var(--line-strong)] backdrop-blur-xl shadow-2xl px-3 py-2 flex items-center gap-3"
            style={{ backgroundColor: 'var(--bg-dock)' }}
          >
            <button
              type="button"
              onClick={onTogglePlay}
              className="tactile-key w-8 h-8 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] flex items-center justify-center shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <div className="min-w-0 max-w-[140px]">
              <div className="text-xs font-semibold text-[var(--ink-primary)] truncate">{song.title}</div>
              <div className="text-[10px] text-[var(--ink-muted)] truncate">{song.artist}</div>
            </div>
            {renderSkinSwitcher(true)}
            <button
              type="button"
              onClick={() => setTurntableCollapsed(false)}
              className="w-7 h-7 rounded-full border border-[var(--line-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--accent)]"
              title="展开黑胶舞台"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed bottom-[66px] md:bottom-5 right-3 sm:right-6 z-40 w-[328px] sm:w-[360px]">
        <div
          className="rounded-2xl border border-[var(--line-strong)] backdrop-blur-xl shadow-2xl overflow-hidden"
          style={{ backgroundColor: 'var(--bg-dock)' }}
        >
          {/* Top Stage Bar */}
          <div className="px-4 py-2.5 border-b border-[var(--line-subtle)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPlaying ? 'bg-[var(--meter-ok)]' : 'bg-[var(--line-strong)]'
                }`}
              />
              <span className="font-tech text-[10px] tracking-[0.16em] text-[var(--accent)] uppercase">
                TURNTABLE · 33⅓ RPM
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {renderSkinSwitcher(true)}
              <button
                type="button"
                onClick={() => setTurntableCollapsed(true)}
                className="w-6 h-6 rounded-md border border-[var(--line-subtle)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                title="收起为迷你胶囊"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Vinyl Platter + Tonearm + Lyric */}
          <div className="p-4 flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <div
                className={`w-24 h-24 rounded-full border border-white/15 bg-[#11100e] shadow-xl flex items-center justify-center relative ${
                  isPlaying ? 'animate-[spin_9s_linear_infinite]' : ''
                }`}
                style={{
                  backgroundImage:
                    'repeating-radial-gradient(circle at center, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 4px)',
                }}
              >
                {song.cover ? (
                  <img
                    src={song.cover}
                    alt={song.title}
                    className="w-11 h-11 rounded-full object-cover border-2 border-[var(--accent)]"
                  />
                ) : (
                  <Disc3 className="w-8 h-8 text-[var(--accent)]" />
                )}
                <span className="absolute w-2 h-2 rounded-full bg-[var(--bg-canvas)] border border-white/30" />
              </div>
              {/* Tactile Tonearm Indicator */}
              <div
                className={`pointer-events-none absolute -top-1 -right-1 w-10 h-1 rounded-full origin-right transition-transform duration-500 ${
                  isPlaying ? '-rotate-[34deg]' : '-rotate-[62deg]'
                }`}
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="font-editorial text-base font-semibold text-[var(--ink-primary)] truncate">
                {song.title}
              </div>
              <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                {song.artist}
              </div>
              <p className="text-[11px] italic text-[var(--ink-muted)] line-clamp-2 leading-relaxed pt-0.5">
                “{song.lyric || song.album || '正在母带监听试听'}”
              </p>
            </div>
          </div>

          {/* Spectrum + Scrub + Controls */}
          <div className="px-4 pb-4 space-y-2.5">
            <div className="flex items-end justify-between gap-[2px] h-5 px-1">
              {bars.map((val, idx) => (
                <span
                  key={idx}
                  className="flex-1 rounded-full transition-[height] duration-100"
                  style={{
                    height: `${Math.max(14, Math.round(val * 100))}%`,
                    backgroundColor: val > 0.72 ? 'var(--accent)' : 'var(--line-strong)',
                    opacity: isPlaying ? 0.92 : 0.4,
                  }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-tech text-[10px] text-[var(--ink-muted)] w-9">{timeLabel}</span>
              <div
                onClick={handleSeek}
                className="flex-1 h-4 flex items-center cursor-pointer"
                title="点击定位进度"
              >
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.round(progress * 100)}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>
              <span className="font-tech text-[10px] text-[var(--ink-muted)] w-9 text-right">
                {song.duration || '00:30'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="tactile-key w-9 h-9 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] flex items-center justify-center"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleToggleLoop}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
                    loopOn
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--line-subtle)] text-[var(--ink-muted)]'
                  }`}
                  title="单曲循环"
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenPosterStudio}
                  className="px-2.5 py-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] text-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  海报速制
                </button>
                <button
                  type="button"
                  onClick={onOpenWorkbench}
                  className="px-2.5 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[10px] font-semibold text-[var(--accent)]"
                >
                  制造台
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // UI 2: EDITORIAL CAPSULE — 悬浮极简黑胶胶囊（高级杂志留白感）
  // =========================================================================
  if (skin === 'capsule') {
    return (
      <div className="pointer-events-none fixed bottom-[64px] md:bottom-4 left-0 md:left-[72px] xl:left-[220px] right-0 z-30 px-3 sm:px-6 flex justify-center">
        <div
          className="pointer-events-auto w-full max-w-3xl rounded-full border border-[var(--line-strong)] backdrop-blur-xl shadow-2xl px-3 sm:px-4 h-14 flex items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--bg-dock)' }}
        >
          {/* Rotating Round Sleeve + Editorial Title */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div
              className={`w-9 h-9 rounded-full overflow-hidden border border-[var(--accent-border)] shrink-0 ${
                isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''
              }`}
            >
              {song.cover ? (
                <img src={song.cover} alt={song.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[var(--bg-inset)]">
                  <Disc3 className="w-4 h-4 text-[var(--accent)]" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-editorial text-sm font-semibold text-[var(--ink-primary)] truncate">
                  {song.title}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)] truncate hidden sm:inline">
                  {song.artist}
                </span>
              </div>
              <div
                onClick={handleSeek}
                className="mt-1 h-2 flex items-center cursor-pointer"
                title="点击跳转试听进度"
              >
                <div className="w-full h-[3px] rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.round(progress * 100)}%`, backgroundColor: 'var(--accent)' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mini Wave + Play/Loop + Skin Switch */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-end gap-[2px] h-4 w-12">
              {bars.slice(0, 10).map((val, idx) => (
                <span
                  key={idx}
                  className="flex-1 rounded-full"
                  style={{
                    height: `${Math.max(18, Math.round(val * 100))}%`,
                    backgroundColor: isPlaying ? 'var(--accent)' : 'var(--line-strong)',
                  }}
                />
              ))}
            </div>
            <span className="font-tech text-[10px] text-[var(--ink-muted)] hidden sm:inline w-9 text-right">
              {timeLabel}
            </span>
            <button
              type="button"
              onClick={handleToggleLoop}
              className={`hidden sm:inline-flex w-7 h-7 rounded-full items-center justify-center border transition ${
                loopOn
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="tactile-key w-9 h-9 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] flex items-center justify-center"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            {renderSkinSwitcher(true)}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // UI 1: CONSOLE DECK — 模拟母带监听控制台（精密硬件默认款）
  // =========================================================================
  return (
    <div
      className="fixed bottom-[58px] md:bottom-0 left-0 md:left-[72px] xl:left-[220px] right-0 z-30 border-t border-[var(--line-subtle)] backdrop-blur-md"
      style={{ backgroundColor: 'var(--bg-dock)' }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Left: Active Master Track Info */}
        <div className="flex items-center gap-2.5 min-w-0 w-44 sm:w-60 shrink-0">
          <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-[var(--line-strong)] shrink-0 bg-[var(--bg-inset)]">
            {song.cover ? (
              <img
                src={song.cover}
                alt={song.title}
                className={`w-full h-full object-cover ${isPlaying ? 'scale-105 transition-transform duration-700' : ''}`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Disc3 className="w-4 h-4 text-[var(--accent)]" />
              </div>
            )}
            {isPlaying && (
              <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-[var(--meter-ok)] ring-2 ring-[var(--bg-canvas)]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                {song.title}
              </span>
              {song.isAiOriginal && (
                <span className="font-tech text-[8px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                  AIGC
                </span>
              )}
            </div>
            <div className="text-[10px] text-[var(--ink-muted)] truncate">
              {song.artist}
            </div>
          </div>
        </div>

        {/* Center: Transport + Scrub Bar + Dual-Tone Analog VU */}
        <div className="flex-1 flex items-center gap-2.5 min-w-0 max-w-2xl">
          <button
            type="button"
            onClick={onTogglePlay}
            className="tactile-key w-8 h-8 rounded-full flex items-center justify-center shrink-0 border border-[var(--accent-border)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)]"
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={handleToggleLoop}
            className={`hidden sm:inline-flex w-7 h-7 rounded-md items-center justify-center border text-xs transition ${
              loopOn
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
            title="单曲循环"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 flex items-center gap-2 min-w-0">
            <span className="font-tech text-[10px] text-[var(--ink-muted)] w-9 text-right shrink-0">
              {timeLabel}
            </span>
            <div
              onClick={handleSeek}
              className="flex-1 h-5 flex items-center cursor-pointer"
              title="点击定位进度"
            >
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-100"
                  style={{ width: `${Math.round(progress * 100)}%`, backgroundColor: 'var(--accent)' }}
                />
              </div>
            </div>
            <span className="font-tech text-[10px] text-[var(--ink-muted)] w-9 shrink-0">
              {song.duration || '00:30'}
            </span>
          </div>

          {/* Analog VU Meter */}
          <div className="hidden lg:flex items-end gap-[2px] h-5 px-2 border-l border-[var(--line-subtle)] shrink-0">
            {bars.slice(0, 18).map((val, idx) => (
              <span
                key={idx}
                className="w-[2px] rounded-full transition-[height] duration-100"
                style={{
                  height: `${Math.max(16, Math.round(val * 100))}%`,
                  backgroundColor:
                    val > 0.78
                      ? 'var(--accent)'
                      : isPlaying
                        ? 'var(--meter-ok)'
                        : 'var(--line-strong)',
                  opacity: isPlaying ? 0.92 : 0.45,
                }}
              />
            ))}
          </div>
        </div>

        {/* Right: 3-Skin Switcher + Quick Jumps */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:block">{renderSkinSwitcher(false)}</div>
          <div className="sm:hidden">{renderSkinSwitcher(true)}</div>
          <button
            type="button"
            onClick={onOpenPosterStudio}
            className="hidden xl:inline-flex tactile-key items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <SlidersHorizontal className="w-3 h-3 text-[var(--accent)]" />
            <span>海报</span>
          </button>
          <button
            type="button"
            onClick={onOpenWorkbench}
            className="hidden xl:inline-flex tactile-key items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-medium text-[var(--accent)]"
          >
            <Sparkles className="w-3 h-3" />
            <span>制造台</span>
          </button>
        </div>
      </div>
    </div>
  );
};
