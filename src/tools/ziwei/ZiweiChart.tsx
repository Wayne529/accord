import React from 'react';
import type FunctionalAstrolabe from 'iztro/lib/astro/FunctionalAstrolabe';
import { getSanfangIndices } from './ziweiAnalyzer';

export type HoroscopeScope = 'origin' | 'decadal' | 'yearly';

interface ZiweiChartProps {
  astrolabe: FunctionalAstrolabe;
  profileName: string;
  selectedIndex: number;
  onSelectPalace: (index: number) => void;
  scope: HoroscopeScope;
  targetYear: number;
}

/**
 * 传统十二宫在 4x4 网格中的固定位置（index 0=寅 .. 11=丑）
 */
const GRID_COORDS: Record<number, { col: number; row: number }> = {
  3: { col: 0, row: 0 }, // 巳
  4: { col: 1, row: 0 }, // 午
  5: { col: 2, row: 0 }, // 未
  6: { col: 3, row: 0 }, // 申
  2: { col: 0, row: 1 }, // 辰
  7: { col: 3, row: 1 }, // 酉
  1: { col: 0, row: 2 }, // 卯
  8: { col: 3, row: 2 }, // 戌
  0: { col: 0, row: 3 }, // 寅
  11: { col: 1, row: 3 }, // 丑
  10: { col: 2, row: 3 }, // 子
  9: { col: 3, row: 3 }, // 亥
};

const MUTAGEN_BADGE: Record<string, string> = {
  禄: 'bg-emerald-900/80 text-emerald-300 border-emerald-600/60',
  权: 'bg-red-950/85 text-red-300 border-red-600/60',
  科: 'bg-sky-950/85 text-sky-300 border-sky-600/60',
  忌: 'bg-purple-950/85 text-purple-300 border-purple-500/60',
};

const GOOD_MINORS = new Set(['左辅', '右弼', '文昌', '文曲', '天魁', '天钺', '禄存', '天马']);
const TOUGH_MINORS = new Set(['擎羊', '陀罗', '火星', '铃星', '地空', '地劫']);

function getPalaceCenter(index: number): { x: number; y: number } {
  const { col, row } = GRID_COORDS[index];
  // 在 400x400 SVG 坐标系中，每个宫格 100x100；线端点收在朝向中宫的内边缘，不遮挡星曜文字
  const cx = col * 100 + 50;
  const cy = row * 100 + 50;
  const pullX = col === 0 ? 86 : col === 3 ? 314 : cx;
  const pullY = row === 0 ? 86 : row === 3 ? 314 : cy;
  return { x: pullX, y: pullY };
}

export const ZiweiChart: React.FC<ZiweiChartProps> = ({
  astrolabe,
  profileName,
  selectedIndex,
  onSelectPalace,
  scope,
  targetYear,
}) => {
  const sf = getSanfangIndices(selectedIndex);
  const sanfangSet = new Set([sf.self, sf.opposite, sf.triA, sf.triB]);

  const horo = astrolabe.horoscope(new Date(targetYear, 5, 15));
  const activeMutagenList =
    scope === 'decadal'
      ? horo.decadal.mutagen
      : scope === 'yearly'
        ? horo.yearly.mutagen
        : [];
  const mutagenLabels = ['禄', '权', '科', '忌'];

  const pSelf = getPalaceCenter(sf.self);
  const pOpp = getPalaceCenter(sf.opposite);
  const pTriA = getPalaceCenter(sf.triA);
  const pTriB = getPalaceCenter(sf.triB);

  const renderPalaceCell = (palaceIndex: number) => {
    const palace = astrolabe.palaces[palaceIndex];
    const isSelected = palaceIndex === selectedIndex;
    const isSanfang = sanfangSet.has(palaceIndex);

    const decadalLabel = horo.decadal.palaceNames[palaceIndex];
    const yearlyLabel = horo.yearly.palaceNames[palaceIndex];
    const isDecadalSoul = palaceIndex === horo.decadal.index;
    const isYearlySoul = palaceIndex === horo.yearly.index;

    return (
      <button
        key={palaceIndex}
        type="button"
        onClick={() => onSelectPalace(palaceIndex)}
        className={`relative flex flex-col justify-between p-1.5 min-h-[104px] text-left border transition-all cursor-pointer overflow-hidden ${
          isSelected
            ? 'bg-[#C8A96E]/[0.14] border-[#C8A96E]/85 z-10 shadow-[inset_0_0_16px_rgba(200,169,110,0.16)]'
            : isSanfang
              ? 'bg-[#C8A96E]/[0.05] border-[#C8A96E]/35'
              : 'bg-[#12100E]/90 border-stone-800/90 hover:border-stone-700'
        }`}
      >
        {/* 上半区：主星 + 辅煞 */}
        <div className="flex items-start justify-between gap-0.5 leading-tight">
          {/* 主星列 */}
          <div className="flex flex-col gap-0.5 min-w-0">
            {palace.majorStars.length > 0 ? (
              palace.majorStars.map((st) => {
                const dynIdx = activeMutagenList.indexOf(st.name);
                const dynMutagen = dynIdx >= 0 ? mutagenLabels[dynIdx] : '';

                return (
                  <div key={st.name} className="flex items-center gap-0.5 flex-wrap">
                    <span className="font-serif-cn text-[11.5px] font-semibold text-[#E88778] tracking-tight">
                      {st.name}
                    </span>
                    {st.brightness && (
                      <span className="text-[8.5px] text-stone-400">
                        {st.brightness}
                      </span>
                    )}
                    {st.mutagen && (
                      <span
                        className={`text-[8px] px-0.5 leading-[11px] border ${
                          MUTAGEN_BADGE[st.mutagen] ?? ''
                        }`}
                      >
                        {st.mutagen}
                      </span>
                    )}
                    {dynMutagen && (
                      <span
                        className="text-[8px] px-0.5 leading-[11px] border border-[#C8A96E]/70 text-[#F2D59B] bg-[#C8A96E]/20"
                        title={scope === 'decadal' ? '大限四化' : '流年四化'}
                      >
                        {scope === 'decadal' ? '限' : '年'}
                        {dynMutagen}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <span className="text-[9px] text-stone-600 italic">空宫</span>
            )}
          </div>

          {/* 辅煞星（紧凑排布，最多展示 4 颗保持手机清晰不爆格） */}
          <div className="flex flex-col items-end gap-[1px] shrink-0">
            {palace.minorStars.slice(0, 4).map((st) => {
              const color = GOOD_MINORS.has(st.name)
                ? 'text-[#D6BC88]'
                : TOUGH_MINORS.has(st.name)
                  ? 'text-stone-400'
                  : 'text-stone-500';
              return (
                <span key={st.name} className={`text-[9px] leading-tight ${color}`}>
                  {st.name}
                  {st.mutagen ? (
                    <em className="not-italic text-[8px] text-emerald-300 ml-0.5">
                      {st.mutagen}
                    </em>
                  ) : null}
                </span>
              );
            })}
          </div>
        </div>

        {/* 底部区：大限岁数 + 干支 + 宫名 */}
        <div className="mt-1 pt-1 border-t border-stone-800/60 flex items-end justify-between gap-0.5">
          <div className="flex flex-col leading-none gap-0.5">
            <span className="text-[8.5px] text-stone-500 tabular-nums">
              {palace.decadal.range[0]}-{palace.decadal.range[1]}
            </span>
            <span className="text-[8px] text-stone-600">{palace.changsheng12}</span>
          </div>

          <div className="flex flex-col items-end leading-none gap-0.5">
            {scope === 'decadal' && (
              <span
                className={`text-[8px] ${
                  isDecadalSoul ? 'text-[#E5C88F] font-semibold' : 'text-amber-500/75'
                }`}
              >
                限·{decadalLabel.slice(0, 2)}
              </span>
            )}
            {scope === 'yearly' && (
              <span
                className={`text-[8px] ${
                  isYearlySoul ? 'text-[#E5C88F] font-semibold' : 'text-sky-400/80'
                }`}
              >
                年·{yearlyLabel.slice(0, 2)}
              </span>
            )}
            <div className="flex items-center gap-0.5">
              {palace.isBodyPalace && (
                <span className="text-[8px] px-0.5 bg-[#C8A96E]/20 text-[#E5C88F] border border-[#C8A96E]/45">
                  身
                </span>
              )}
              <span className="text-[9px] text-stone-400">
                {palace.heavenlyStem}
                {palace.earthlyBranch}
              </span>
              <span
                className={`font-serif-cn text-[10.5px] font-medium ${
                  palace.name === '命宫' ? 'text-[#E5C88F]' : 'text-[#E8E1D3]'
                }`}
              >
                {palace.name}
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="relative w-full select-none">
      {/* 4x4 经典文墨十二宫方盘 */}
      <div className="grid grid-cols-4 border border-stone-800/90 bg-[#0D0C0B]">
        {/* Row 0: 巳(3) 午(4) 未(5) 申(6) */}
        {renderPalaceCell(3)}
        {renderPalaceCell(4)}
        {renderPalaceCell(5)}
        {renderPalaceCell(6)}

        {/* Row 1: 辰(2) + 中宫(2x2) + 酉(7) */}
        {renderPalaceCell(2)}
        <div className="col-span-2 row-span-2 relative flex flex-col items-center justify-center p-2.5 text-center border border-stone-800/70 bg-gradient-to-b from-[#171411]/95 to-[#100E0C]/95 overflow-hidden">
          {/* 极淡罗盘暗金十字线 */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.07]">
            <div className="w-32 h-32 rounded-full border border-[#C8A96E]" />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              <span className="font-serif-cn text-sm font-semibold tracking-[0.18em] text-[#F2ECE0]">
                {profileName || '本命盘'}
              </span>
              <span className="text-[10px] px-1 py-0.2 border border-[#C8A96E]/40 text-[#DFC186]">
                {astrolabe.gender} · {astrolabe.fiveElementsClass}
              </span>
            </div>

            <div className="text-[10px] text-stone-400 leading-snug mt-0.5 space-y-0.5">
              <p className="tabular-nums">阳历 {astrolabe.solarDate}</p>
              <p>农历 {astrolabe.lunarDate}</p>
              <p className="text-[#C8A96E]/90 font-serif-cn tracking-[0.12em]">
                {astrolabe.chineseDate}
              </p>
            </div>

            <div className="flex items-center gap-2.5 text-[9.5px] text-stone-400 mt-1 pt-1 border-t border-stone-800/80">
              <span>命主 {astrolabe.soul}</span>
              <span className="text-stone-700">|</span>
              <span>身主 {astrolabe.body}</span>
            </div>

            {scope !== 'origin' && (
              <div className="mt-0.5 text-[9px] text-[#DFC186]/90 tracking-[0.08em]">
                {scope === 'decadal'
                  ? `大限：${astrolabe.palaces[horo.decadal.index].name}宫 (${astrolabe.palaces[horo.decadal.index].decadal.range[0]}-${astrolabe.palaces[horo.decadal.index].decadal.range[1]}岁)`
                  : `${targetYear} 流年：${horo.yearly.heavenlyStem}${horo.yearly.earthlyBranch}年`}
              </div>
            )}
          </div>
        </div>
        {renderPalaceCell(7)}

        {/* Row 2: 卯(1) + [中宫延续] + 戌(8) */}
        {renderPalaceCell(1)}
        {renderPalaceCell(8)}

        {/* Row 3: 寅(0) 丑(11) 子(10) 亥(9) */}
        {renderPalaceCell(0)}
        {renderPalaceCell(11)}
        {renderPalaceCell(10)}
        {renderPalaceCell(9)}
      </div>

      {/* 三方四正暗金连线层（严格穿透点击，精准落于中宫交汇） */}
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
        aria-hidden="true"
      >
        {/* 对宫冲照线 */}
        <line
          x1={pSelf.x}
          y1={pSelf.y}
          x2={pOpp.x}
          y2={pOpp.y}
          stroke="#C8A96E"
          strokeOpacity="0.48"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        {/* 三合会照三角线 */}
        <line
          x1={pSelf.x}
          y1={pSelf.y}
          x2={pTriA.x}
          y2={pTriA.y}
          stroke="#C8A96E"
          strokeOpacity="0.42"
          strokeWidth="1.1"
        />
        <line
          x1={pSelf.x}
          y1={pSelf.y}
          x2={pTriB.x}
          y2={pTriB.y}
          stroke="#C8A96E"
          strokeOpacity="0.42"
          strokeWidth="1.1"
        />
        <line
          x1={pTriA.x}
          y1={pTriA.y}
          x2={pTriB.x}
          y2={pTriB.y}
          stroke="#C8A96E"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle cx={pSelf.x} cy={pSelf.y} r="3" fill="#E5C88F" fillOpacity="0.85" />
      </svg>
    </div>
  );
};
