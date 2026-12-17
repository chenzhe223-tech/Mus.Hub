import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import type { UiTheme } from '../types';
import { getThemeMeta, UI_THEMES } from '../utils/storage';

interface ThemeAtelierSwitcherProps {
  theme: UiTheme;
  onChange: (next: UiTheme) => void;
  compact?: boolean;
}

export const ThemeAtelierSwitcher: React.FC<ThemeAtelierSwitcherProps> = ({
  theme,
  onChange,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const activeMeta = getThemeMeta(theme);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={`切换视觉氛围（当前：${activeMeta.label}）`}
        className="tactile-key inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-panel)] hover:border-[var(--accent-border)] text-[11px] font-medium text-[var(--ink-primary)]"
      >
        <span className="inline-flex items-center -space-x-1" aria-hidden="true">
          {activeMeta.swatches.map((hex, index) => (
            <span
              key={hex + index}
              className="w-2.5 h-2.5 rounded-full border border-[var(--line-strong)]"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        {!compact && (
          <span className="hidden sm:inline tracking-wide">{activeMeta.shortLabel}</span>
        )}
        <ChevronDown
          className={`w-3 h-3 text-[var(--ink-muted)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[var(--accent)]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="选择视觉氛围风格"
          className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-panel)] shadow-2xl p-2 z-50"
        >
          <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-[var(--line-subtle)] mb-1.5">
            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="text-[11px] font-semibold tracking-wider text-[var(--ink-primary)]">
                氛围风格 · ATELIER
              </span>
            </div>
            <span className="font-tech text-[10px] text-[var(--ink-muted)]">4 EDITIONS</span>
          </div>

          <div className="space-y-1">
            {UI_THEMES.map((item) => {
              const isSelected = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-xl border transition flex items-start gap-3 ${
                    isSelected
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                      : 'border-transparent hover:bg-[var(--bg-hover)] hover:border-[var(--line-subtle)]'
                  }`}
                >
                  {/* Miniature Tactile Swatch Card */}
                  <div
                    className="w-10 h-10 rounded-lg border shrink-0 flex flex-col justify-between p-1.5 overflow-hidden"
                    style={{
                      backgroundColor: item.swatches[0],
                      borderColor: item.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(24,20,16,0.14)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.swatches[2] }}
                      />
                      <span
                        className="w-3 h-[2px] rounded-full opacity-60"
                        style={{ backgroundColor: item.isDark ? '#f2ede4' : '#211b15' }}
                      />
                    </div>
                    <div
                      className="w-full h-2.5 rounded-sm"
                      style={{ backgroundColor: item.swatches[1] }}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--ink-primary)]">
                        {item.label}
                      </span>
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                      ) : (
                        <span className="font-tech text-[9px] text-[var(--ink-muted)] uppercase">
                          {item.isDark ? 'DARK' : 'LIGHT'}
                        </span>
                      )}
                    </div>
                    <div className="font-tech text-[9px] tracking-[0.12em] text-[var(--accent)] uppercase mt-0.5 truncate">
                      {item.editionTag}
                    </div>
                    <p className="text-[11px] leading-snug text-[var(--ink-secondary)] mt-0.5 line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
