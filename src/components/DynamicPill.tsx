import React from 'react';

export type PillTone = 'gold' | 'vermilion' | 'silver';

export interface PillState {
  visible: boolean;
  mode: 'loading' | 'result';
  title: string;
  subtitle?: string;
  tone?: PillTone;
}

interface DynamicPillProps {
  pill: PillState;
  onDismiss: () => void;
}

/**
 * 灵动岛启发式 · 顶部暗金弹性胶囊（Dynamic Pill）
 * - 平时完全隐藏，全机型无违和感
 * - 触发瞬间从顶部居中弹性弹出（loading 紧凑态 -> result 展开态无缝变形）
 */
export const DynamicPill: React.FC<DynamicPillProps> = ({ pill, onDismiss }) => {
  const isLoading = pill.mode === 'loading';
  const tone = pill.tone ?? 'gold';

  const dotClass =
    tone === 'vermilion'
      ? 'bg-[#D85240] shadow-[0_0_8px_rgba(216,82,64,0.85)]'
      : tone === 'silver'
        ? 'bg-stone-300 shadow-[0_0_8px_rgba(214,211,209,0.7)]'
        : 'bg-[#DFC186] shadow-[0_0_8px_rgba(223,193,134,0.85)]';

  const borderClass =
    tone === 'vermilion'
      ? 'border-[#B64232]/55'
      : tone === 'silver'
        ? 'border-stone-500/45'
        : 'border-[#C8A96E]/50';

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-50 safe-pill-top flex justify-center transition-all duration-300 ${
        pill.visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <button
        type="button"
        onClick={onDismiss}
        aria-live="polite"
        className={`dynamic-pill-spring flex items-center gap-2.5 rounded-full bg-[#090807]/95 backdrop-blur-xl border shadow-[0_10px_30px_rgba(0,0,0,0.72)] text-left cursor-pointer ${borderClass} ${
          isLoading ? 'px-4 py-1.5' : 'px-4.5 py-2'
        } ${
          pill.visible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-75 -translate-y-4'
        }`}
      >
        {/* 左侧灵动指示光点 */}
        <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
          {isLoading && (
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${dotClass}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotClass}`} />
        </span>

        {/* 文案区 */}
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="font-serif-cn text-xs font-semibold tracking-[0.18em] text-[#F4EFE4]">
            {pill.title}
          </span>
          {pill.subtitle && (
            <span className="text-[11px] tracking-[0.08em] text-stone-400">
              {pill.subtitle}
            </span>
          )}
        </div>
      </button>
    </div>
  );
};
