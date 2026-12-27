import React from 'react';
import type FunctionalAstrolabe from 'iztro/lib/astro/FunctionalAstrolabe';
import { getSanfangIndices } from './ziweiAnalyzer';
import { STEM_MUTAGENS, getYinYangGender } from './trueSolarTime';

export type HoroscopeScope = 'origin' | 'decadal' | 'yearly' | 'monthly' | 'daily';
export type ChartViewMode = 'sanhe' | 'feixing' | 'sihua';

export interface TargetHoroscopeDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
}

export interface SolarDisplayMeta {
  clockText: string;
  trueSolarText: string;
  city?: string;
  useTrueSolar?: boolean;
}

interface ZiweiChartProps {
  astrolabe: FunctionalAstrolabe;
  profileName: string;
  selectedIndex: number;
  onSelectPalace: (index: number) => void;
  scope: HoroscopeScope;
  chartMode: ChartViewMode;
  targetDate: TargetHoroscopeDate;
  solarMeta?: SolarDisplayMeta;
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

const FLY_STROKE: Record<string, string> = {
  禄: '#34D399',
  权: '#F87171',
  科: '#38BDF8',
  忌: '#C084FC',
};

const GOOD_MINORS = new Set(['左辅', '右弼', '文昌', '文曲', '天魁', '天钺', '禄存', '天马']);
const TOUGH_MINORS = new Set(['擎羊', '陀罗', '火星', '铃星', '地空', '地劫']);

function getPalaceCenter(index: number): { x: number; y: number } {
  const { col, row } = GRID_COORDS[index];
  const cx = col * 100 + 50;
  const cy = row * 100 + 50;
  const pullX = col === 0 ? 88 : col === 3 ? 312 : cx;
  const pullY = row === 0 ? 88 : row === 3 ? 312 : cy;
  return { x: pullX, y: pullY };
}

export const ZiweiChart: React.FC<ZiweiChartProps> = ({
  astrolabe,
  profileName,
  selectedIndex,
  onSelectPalace,
  scope,
  chartMode,
  targetDate,
  solarMeta,
}) => {
  const sf = getSanfangIndices(selectedIndex);
  const sanfangSet = new Set([sf.self, sf.opposite, sf.triA, sf.triB]);

  const horo = astrolabe.horoscope(
    new Date(targetDate.year, Math.max(0, targetDate.month - 1), Math.min(28, targetDate.day))
  );

  const mutagenLabels = ['禄', '权', '科', '忌'] as const;

  const activeScopeObj =
    scope === 'decadal'
      ? horo.decadal
      : scope === 'yearly'
        ? horo.yearly
        : scope === 'monthly'
          ? horo.monthly
          : scope === 'daily'
            ? horo.daily
            : null;

  const activeMutagenList = activeScopeObj ? activeScopeObj.mutagen : [];
  const scopePrefix =
    scope === 'decadal'
      ? '限'
      : scope === 'yearly'
        ? '年'
        : scope === 'monthly'
          ? '月'
          : scope === 'daily'
            ? '日'
            : '';

  // 飞星模式：以当前选中宫位的宫干（Heavenly Stem）推算四化飞入宫位
  const selectedPalace = astrolabe.palaces[selectedIndex];
  const flyTargets: Array<{
    mutagen: (typeof mutagenLabels)[number];
    starName: string;
    targetIndex: number;
    isSelf: boolean;
  }> = [];

  if (selectedPalace) {
    const stemStars = STEM_MUTAGENS[selectedPalace.heavenlyStem] ?? [];
    stemStars.forEach((starName, idx) => {
      const target = astrolabe.palaces.find(
        (p) =>
          p.majorStars.some((s) => s.name === starName) ||
          p.minorStars.some((s) => s.name === starName)
      );
      if (target) {
        flyTargets.push({
          mutagen: mutagenLabels[idx],
          starName,
          targetIndex: target.index,
          isSelf: target.index === selectedIndex,
        });
      }
    });
  }

  const flyByPalace = new Map<number, typeof flyTargets>();
  flyTargets.forEach((item) => {
    const arr = flyByPalace.get(item.targetIndex) ?? [];
    arr.push(item);
    flyByPalace.set(item.targetIndex, arr);
  });

  // 解析四柱干支（例如 "乙亥 壬午 辛未 甲午"）
  const pillars = astrolabe.chineseDate.trim().split(/\s+/).slice(0, 4);
  const yearStem = pillars[0]?.[0] ?? '甲';
  const yinYangGender = getYinYangGender(yearStem, astrolabe.gender);

  const pSelf = getPalaceCenter(sf.self);
  const pOpp = getPalaceCenter(sf.opposite);
  const pTriA = getPalaceCenter(sf.triA);
  const pTriB = getPalaceCenter(sf.triB);

  const renderPalaceCell = (palaceIndex: number) => {
    const palace = astrolabe.palaces[palaceIndex];
    const isSelected = palaceIndex === selectedIndex;
    const isSanfang = chartMode === 'sanhe' && sanfangSet.has(palaceIndex);
    const fliesHere = chartMode === 'feixing' ? flyByPalace.get(palaceIndex) ?? [] : [];

    const hasNatalMutagen =
      palace.majorStars.some((s) => Boolean(s.mutagen)) ||
      palace.minorStars.some((s) => Boolean(s.mutagen));
    const hasDynMutagen =
      activeMutagenList.length > 0 &&
      (palace.majorStars.some((s) => activeMutagenList.includes(s.name)) ||
        palace.minorStars.some((s) => activeMutagenList.includes(s.name)));
    const isSihuaHighlight = chartMode === 'sihua' && (hasNatalMutagen || hasDynMutagen);

    const scopePalaceLabel = activeScopeObj ? activeScopeObj.palaceNames[palaceIndex] : '';
    const isScopeSoul = activeScopeObj ? palaceIndex === activeScopeObj.index : false;

    return (
      <button
        key={palaceIndex}
        type="button"
        onClick={() => onSelectPalace(palaceIndex)}
        className={`relative h-full flex flex-col justify-between p-1.5 text-left border transition-all cursor-pointer overflow-hidden ${
          isSelected
            ? 'bg-[#C8A96E]/[0.15] border-[#C8A96E]/90 z-10 shadow-[inset_0_0_16px_rgba(200,169,110,0.18)]'
            : fliesHere.length > 0
              ? 'bg-[#C8A96E]/[0.08] border-[#C8A96E]/55'
              : isSanfang || isSihuaHighlight
                ? 'bg-[#C8A96E]/[0.05] border-[#C8A96E]/35'
                : 'bg-[#12100E]/92 border-stone-800/90 hover:border-stone-700'
        }`}
      >
        {/* 上半区：主星 + 辅煞 / 飞星标记 */}
        <div className="flex items-start justify-between gap-0.5 leading-tight">
          <div className="flex flex-col gap-0.5 min-w-0">
            {palace.majorStars.length > 0 ? (
              palace.majorStars.map((st) => {
                const dynIdx = activeMutagenList.indexOf(st.name);
                const dynMutagen = dynIdx >= 0 ? mutagenLabels[dynIdx] : '';

                return (
                  <div key={st.name} className="flex items-center gap-0.5 flex-wrap">
                    <span className="font-serif-cn text-[11px] font-semibold text-[#E88778] tracking-tight">
                      {st.name}
                    </span>
                    {st.brightness && (
                      <span className="text-[8px] text-stone-400">{st.brightness}</span>
                    )}
                    {st.mutagen && (
                      <span
                        className={`text-[7.5px] px-0.5 leading-[11px] border ${
                          MUTAGEN_BADGE[st.mutagen] ?? ''
                        }`}
                      >
                        {st.mutagen}
                      </span>
                    )}
                    {dynMutagen && (
                      <span
                        className="text-[7.5px] px-0.5 leading-[11px] border border-[#C8A96E]/75 text-[#F2D59B] bg-[#C8A96E]/20"
                        title={`${scopePrefix}四化`}
                      >
                        {scopePrefix}
                        {dynMutagen}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <span className="text-[8.5px] text-stone-600 italic">空宫</span>
            )}
          </div>

          <div className="flex flex-col items-end gap-[1px] shrink-0">
            {fliesHere.map((f) => (
              <span
                key={`${f.mutagen}-${f.starName}`}
                className={`text-[7.5px] px-0.5 leading-[11px] border font-medium ${
                  MUTAGEN_BADGE[f.mutagen] ?? ''
                }`}
              >
                {f.isSelf ? `自${f.mutagen}` : `飞${f.mutagen}`}
              </span>
            ))}
            {palace.minorStars.slice(0, fliesHere.length > 0 ? 3 : 4).map((st) => {
              const color = GOOD_MINORS.has(st.name)
                ? 'text-[#D6BC88]'
                : TOUGH_MINORS.has(st.name)
                  ? 'text-stone-400'
                  : 'text-stone-500';
              return (
                <span key={st.name} className={`text-[8.5px] leading-tight ${color}`}>
                  {st.name}
                  {st.mutagen ? (
                    <em className="not-italic text-[7.5px] text-emerald-300 ml-0.5">
                      {st.mutagen}
                    </em>
                  ) : null}
                </span>
              );
            })}
          </div>
        </div>

        {/* 底部区：大限岁数 + 博士/长生十二神 + 运限叠宫 + 干支宫名 */}
        <div className="mt-1 pt-1 border-t border-stone-800/60 flex items-end justify-between gap-0.5">
          <div className="flex flex-col leading-none gap-0.5">
            <span className="text-[8px] text-stone-400 tabular-nums">
              {palace.decadal.range[0]}~{palace.decadal.range[1]}
            </span>
            <span className="text-[7.5px] text-stone-500">
              {palace.boshi12} · {palace.changsheng12}
            </span>
          </div>

          <div className="flex flex-col items-end leading-none gap-0.5">
            {scopePalaceLabel && (
              <span
                className={`text-[8px] ${
                  isScopeSoul
                    ? 'text-[#F2D59B] font-semibold'
                    : scope === 'decadal'
                      ? 'text-amber-400/80'
                      : scope === 'yearly'
                        ? 'text-sky-400/85'
                        : scope === 'monthly'
                          ? 'text-emerald-400/85'
                          : 'text-purple-300/85'
                }`}
              >
                {scopePrefix}·{scopePalaceLabel.slice(0, 2)}
              </span>
            )}
            <div className="flex items-center gap-0.5">
              {palace.isBodyPalace && (
                <span className="text-[7.5px] px-0.5 bg-[#C8A96E]/20 text-[#E5C88F] border border-[#C8A96E]/45">
                  身
                </span>
              )}
              <span className="text-[8.5px] text-stone-400">
                {palace.heavenlyStem}
                {palace.earthlyBranch}
              </span>
              <span
                className={`font-serif-cn text-[10px] font-medium ${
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
    <div className="relative w-full h-full flex-1 min-h-0 select-none">
      {/* 4x4 文墨专业版十二宫方盘（grid-rows-4 h-full 自动撑满竖屏为竖方形宫格） */}
      <div className="grid grid-cols-4 grid-rows-4 h-full w-full border border-stone-800/90 bg-[#0D0C0B]">
        {/* Row 0: 巳(3) 午(4) 未(5) 申(6) */}
        {renderPalaceCell(3)}
        {renderPalaceCell(4)}
        {renderPalaceCell(5)}
        {renderPalaceCell(6)}

        {/* Row 1: 辰(2) + 专业中宫(2x2) + 酉(7) */}
        {renderPalaceCell(2)}
        <div className="col-span-2 row-span-2 relative flex flex-col items-center justify-between p-2 text-center border border-stone-800/70 bg-gradient-to-b from-[#171411]/95 to-[#100E0C]/95 overflow-hidden">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
            <div className="w-36 h-36 rounded-full border border-[#C8A96E]" />
          </div>

          {/* 顶部：姓名 + 阴阳男女 + 五行局 */}
          <div className="relative z-10 w-full space-y-1">
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span className="font-serif-cn text-[13px] font-semibold tracking-[0.16em] text-[#F2ECE0]">
                {profileName || '本命盘'}
              </span>
              <span className="text-[9.5px] px-1 py-0.2 border border-[#C8A96E]/45 text-[#DFC186]">
                {yinYangGender} · {astrolabe.fiveElementsClass}
              </span>
            </div>

            {/* 真太阳时 / 钟表时间 / 农历 */}
            <div className="text-[9.5px] text-stone-400 leading-tight space-y-0.5 tabular-nums">
              {solarMeta ? (
                <>
                  <p className="text-[#E6D5B4]">
                    真太阳：{solarMeta.trueSolarText}
                  </p>
                  <p className="text-stone-500">
                    钟表：{solarMeta.clockText}
                    {solarMeta.city ? ` · ${solarMeta.city}` : ''}
                  </p>
                </>
              ) : (
                <p>阳历：{astrolabe.solarDate}</p>
              )}
              <p className="truncate">农历：{astrolabe.lunarDate}</p>
            </div>
          </div>

          {/* 中部：竖排四柱八字 */}
          <div className="relative z-10 w-full py-1 border-y border-stone-800/80 my-1">
            <div className="grid grid-cols-4 gap-1 text-center">
              {['年柱', '月柱', '日柱', '时柱'].map((label, idx) => {
                const gz = pillars[idx] ?? '--';
                return (
                  <div key={label} className="flex flex-col items-center leading-tight">
                    <span className="text-[8px] text-stone-500">{label}</span>
                    <span className="font-serif-cn text-[11px] font-semibold text-[#E88778]">
                      {gz[0] ?? '-'}
                    </span>
                    <span className="font-serif-cn text-[11px] font-semibold text-[#DFC186]">
                      {gz[1] ?? '-'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 底部：命主/身主 + 当前运限或飞星图例 */}
          <div className="relative z-10 w-full space-y-0.5">
            <div className="flex items-center justify-center gap-2 text-[9px] text-stone-400">
              <span>命主:{astrolabe.soul}</span>
              <span className="text-stone-700">|</span>
              <span>身主:{astrolabe.body}</span>
            </div>

            {chartMode === 'feixing' ? (
              <div className="flex items-center justify-center gap-1.5 text-[8.5px] pt-0.5">
                <span className="text-stone-500">{selectedPalace?.heavenlyStem}干:</span>
                <span className="text-emerald-400">→禄</span>
                <span className="text-red-400">→权</span>
                <span className="text-sky-400">→科</span>
                <span className="text-purple-300">→忌</span>
              </div>
            ) : scope !== 'origin' ? (
              <p className="text-[8.5px] text-[#DFC186]/90 truncate">
                {scope === 'decadal'
                  ? `大限 ${astrolabe.palaces[horo.decadal.index].name} (${astrolabe.palaces[horo.decadal.index].decadal.range[0]}~${astrolabe.palaces[horo.decadal.index].decadal.range[1]}岁)`
                  : scope === 'yearly'
                    ? `${targetDate.year}流年 · ${horo.yearly.heavenlyStem}${horo.yearly.earthlyBranch}年`
                    : scope === 'monthly'
                      ? `${targetDate.year}年${targetDate.month}月 · ${horo.monthly.heavenlyStem}${horo.monthly.earthlyBranch}月`
                      : `${targetDate.month}月${targetDate.day}日 · ${horo.daily.heavenlyStem}${horo.daily.earthlyBranch}日`}
              </p>
            ) : (
              <p className="text-[8.5px] text-stone-500">点任意宫查看三合与飞星</p>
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

      {/* SVG 连线层：三合模式画三方四正；飞星模式画宫干四化彩色飞线 */}
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
        aria-hidden="true"
      >
        {chartMode === 'sanhe' && (
          <>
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
          </>
        )}

        {chartMode === 'feixing' &&
          flyTargets.map((f) => {
            const to = getPalaceCenter(f.targetIndex);
            const color = FLY_STROKE[f.mutagen] ?? '#C8A96E';
            if (f.isSelf) {
              return (
                <circle
                  key={`${f.mutagen}-${f.targetIndex}`}
                  cx={pSelf.x}
                  cy={pSelf.y}
                  r="7"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.6"
                  strokeOpacity="0.85"
                />
              );
            }
            return (
              <g key={`${f.mutagen}-${f.targetIndex}`}>
                <line
                  x1={pSelf.x}
                  y1={pSelf.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={color}
                  strokeOpacity="0.72"
                  strokeWidth="1.4"
                  strokeDasharray={f.mutagen === '忌' ? '4 2.5' : undefined}
                />
                <circle cx={to.x} cy={to.y} r="3.2" fill={color} fillOpacity="0.92" />
              </g>
            );
          })}
      </svg>
    </div>
  );
};
