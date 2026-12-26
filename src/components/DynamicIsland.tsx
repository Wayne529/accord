import React, { useEffect, useState } from 'react';

export type IslandTone = 'gold' | 'vermilion' | 'silver';

export interface IslandState {
  visible: boolean;
  mode: 'loading' | 'result';
  shortLabel?: string; // 左右两翼紧凑态右侧 2 字短语
  title: string;
  subtitle?: string;
  tone?: IslandTone;
}

interface DynamicIslandProps {
  island: IslandState;
  onDismiss: () => void;
}

/**
 * 探测当前是否为带真灵动岛的 iOS 独立桌面 PWA（safe-area-inset-top >= 52px）
 */
function detectDynamicIsland(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);';
  document.body.appendChild(probe);
  const safeTop = parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
  document.body.removeChild(probe);

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);

  return isStandalone && safeTop >= 52;
}

/**
 * 像素级对齐 iPhone 真灵动岛（top: 11px, 126x37px 纯黑药丸）：
 * - 隐藏态：严丝合缝藏在 126x37px 硬件灵动岛后方
 * - loading 态：向左右两翼延展至 236x37px（左右避开中间 126px 摄像头开孔）
 * - result 态：向下平滑膨胀为 336x92px 纯黑大岛（上 37px 自动让出物理黑孔，下方呈现结果）
 * - 非灵动岛设备自动静默不渲染
 */
export const DynamicIsland: React.FC<DynamicIslandProps> = ({ island, onDismiss }) => {
  const [hasIsland, setHasIsland] = useState(false);

  useEffect(() => {
    const check = () => setHasIsland(detectDynamicIsland());
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!hasIsland) return null;

  const isVisible = island.visible;
  const isLoading = isVisible && island.mode === 'loading';
  const isResult = isVisible && island.mode === 'result';
  const tone = island.tone ?? 'gold';

  const dotColor =
    tone === 'vermilion'
      ? 'bg-[#E05340] shadow-[0_0_10px_rgba(224,83,64,0.9)]'
      : tone === 'silver'
        ? 'bg-stone-300 shadow-[0_0_8px_rgba(214,211,209,0.75)]'
        : 'bg-[#E5C687] shadow-[0_0_10px_rgba(229,198,135,0.9)]';

  const glowShadow = isVisible
    ? tone === 'vermilion'
      ? '0 10px 30px rgba(0,0,0,0.85), 0 0 0 1px rgba(182,66,50,0.45)'
      : tone === 'silver'
        ? '0 10px 30px rgba(0,0,0,0.85), 0 0 0 1px rgba(168,162,158,0.35)'
        : '0 10px 30px rgba(0,0,0,0.85), 0 0 0 1px rgba(200,169,110,0.42)'
    : 'none';

  return (
    <div
      className={`fixed top-[11px] left-1/2 -translate-x-1/2 z-[60] flex justify-center ${
        isResult ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div
        role={isResult ? 'button' : undefined}
        onClick={isResult ? onDismiss : undefined}
        aria-live="polite"
        className="di-spring relative bg-black overflow-hidden flex flex-col justify-between"
        style={{
          width: isResult ? 'min(calc(100vw - 28px), 336px)' : isLoading ? '236px' : '126px',
          height: isResult ? '92px' : '37px',
          borderRadius: isResult ? '34px' : '20px',
          opacity: isVisible ? 1 : 0,
          boxShadow: glowShadow,
        }}
      >
        {/* 上半 37px 区域：与硬件灵动岛完全齐平，仅在左右两翼（避开中间 126px 黑孔）显示 loading 态 */}
        <div className="h-[37px] w-full flex items-center justify-between px-3.5 shrink-0">
          {/* 左翼呼吸光点 */}
          <div
            className={`flex items-center transition-opacity duration-200 ${
              isLoading ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${dotColor}`}
              />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor}`} />
            </span>
          </div>

          {/* 中间 126px 留空给物理灵动岛摄像头 */}
          <div className="w-[126px] shrink-0" />

          {/* 右翼简短 2 字状态 */}
          <span
            className={`font-serif-cn text-[11px] tracking-[0.14em] text-[#E8CE96] whitespace-nowrap transition-opacity duration-200 ${
              isLoading ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {island.shortLabel || island.title.slice(0, 2)}
          </span>
        </div>

        {/* 下半 55px 区域：result 展开态内容（完全在硬件灵动岛正下方，清晰无遮挡） */}
        <div
          className={`h-[55px] px-5 pb-1.5 flex items-center justify-between gap-3 transition-opacity duration-250 ${
            isResult ? 'opacity-100 delay-100' : 'opacity-0'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor}`} />
            <div className="flex items-baseline gap-2 truncate">
              <span className="font-serif-cn text-sm font-semibold tracking-[0.18em] text-[#F5EFE4] truncate">
                {island.title}
              </span>
              {island.subtitle && (
                <span className="text-[11px] tracking-[0.06em] text-stone-400 truncate">
                  {island.subtitle}
                </span>
              )}
            </div>
          </div>
          <span className="text-[10px] tracking-[0.2em] text-[#C8A96E]/75 uppercase shrink-0">
            Accord
          </span>
        </div>
      </div>
    </div>
  );
};
