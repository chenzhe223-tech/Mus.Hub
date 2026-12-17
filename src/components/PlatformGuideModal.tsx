import React, { useEffect } from 'react';
import { BookOpen, Scale, ShieldCheck, X } from 'lucide-react';

interface PlatformGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const PlatformGuideModal: React.FC<PlatformGuideModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[var(--line-strong)] bg-[var(--bg-panel)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--line-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            <span className="font-editorial text-base font-semibold text-[var(--ink-primary)]">
              音画 SONIC SUPER · 平台介绍与知识产权合规说明
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg border border-[var(--line-subtle)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[78vh] overflow-y-auto custom-scroll text-xs leading-relaxed">
          {/* Platform Architecture Overview */}
          <section className="space-y-2.5">
            <div className="font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
              PLATFORM OVERVIEW · 平台核心架构
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  title: '01 趋势总控',
                  desc: '聚合全球及华语多源流行榜单、标杆歌手专辑收听热度与跨曲风黄金配比分析，配 Flow Music Plus 10,000 月度积分燃尽精算。',
                },
                {
                  title: '02 艺人经纪',
                  desc: 'DAVYLAB 作为总制作人与厂牌，为签约数字人明星永久锁定固定外貌角色（Flow Ingredient）与固定声纹（Lyria DNA + Seed-VC）。',
                },
                {
                  title: '03 音乐制造台',
                  desc: '支持单曲与跨曲风概念专辑双轨生产，横向 5 站覆盖策划作词、Flow 出曲与多 Take 盲测、动态海报、12×12 导演级微表情 MV 与宣发打包。',
                },
                {
                  title: '04 资产库 & 经典海报台',
                  desc: '自动扫描本地 Inbox 完整歌曲（去重且排除海报/短片）、自动沉淀歌曲策划历史档案，并保留独立音画海报与宣传片速制能力。',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-3 rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-inset)] space-y-1"
                >
                  <div className="font-semibold text-[var(--ink-primary)]">{item.title}</div>
                  <p className="text-[11px] text-[var(--ink-secondary)]">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Concise Legal IP & Compliance Declaration */}
          <section className="space-y-2.5 pt-3 border-t border-[var(--line-subtle)]">
            <div className="flex items-center gap-1.5 font-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
              <Scale className="w-3.5 h-3.5" />
              <span>IP OWNERSHIP & AIGC COMPLIANCE · 权属与合规</span>
            </div>

            <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2.5 flex items-center gap-2 text-[11px] font-medium text-[var(--ink-primary)]">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span className="font-tech">
                © {new Date().getFullYear()} [艺人署名] · Produced by DAVYLAB · AI 辅助创作（含 SynthID 溯源）
              </span>
            </div>

            <ul className="space-y-2 text-[11px] text-[var(--ink-secondary)]">
              <li>
                <strong className="text-[var(--ink-primary)]">1. 原创作品权属：</strong>
                由制作人主导创意策划、作词、编排、选曲及视觉定稿的原创单曲与专辑，相关编排与独创性表达权益归属出品方与创作者（遵循适用著作权法及底层生成服务条款）。
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">2. AIGC 显隐式合规标识：</strong>
                发行成品统一落印精简显式标识（<code className="font-tech">AI 辅助创作</code>），并保留平台原始隐式数字水印（<code className="font-tech">SynthID / C2PA</code>），不得去除或篡改溯源元数据。
              </li>
              <li>
                <strong className="text-[var(--ink-primary)]">3. 第三方版权与肖像边界：</strong>
                榜单检索提供的 30 秒正版试听流仅作学习与赏析，版权归原唱片公司及权利人所有；原创作品严禁冒用、克隆或侵害任何真实艺人的肖像权与声音权益。
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
