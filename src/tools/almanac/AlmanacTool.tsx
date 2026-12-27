import React, { useState, useMemo } from 'react';
import { Solar } from 'lunar-typescript';
import { ChevronLeft, ChevronRight, Compass, Sparkles } from 'lucide-react';
import type { ToolProps } from '../types';

const SHICHEN_TIME_RANGE: Record<string, string> = {
  子: '23-01',
  丑: '01-03',
  寅: '03-05',
  卯: '05-07',
  辰: '07-09',
  巳: '09-11',
  午: '11-13',
  未: '13-15',
  申: '15-17',
  酉: '17-19',
  戌: '19-21',
  亥: '21-23',
};

const WEEKDAY_CN = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

function formatYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getCurrentShichenIndex(): number {
  const h = new Date().getHours();
  if (h === 23 || h === 0) return 0;
  return Math.floor((h + 1) / 2);
}

export const AlmanacTool: React.FC<ToolProps> = () => {
  const [dateStr, setDateStr] = useState<string>(() => formatYmd(new Date()));
  const [selectedShichenIdx, setSelectedShichenIdx] = useState<number>(() =>
    getCurrentShichenIndex()
  );

  const isToday = dateStr === formatYmd(new Date());

  const shiftDays = (delta: number) => {
    const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10));
    const dt = new Date(y, (m || 1) - 1, (d || 1) + delta);
    setDateStr(formatYmd(dt));
  };

  const info = useMemo(() => {
    const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10));
    const solar = Solar.fromYmd(y || 2026, m || 1, d || 1);
    const lunar = solar.getLunar();

    const timesRaw = lunar.getTimes().slice(0, 12);
    const shichenList = timesRaw.map((t, idx) => ({
      idx,
      zhi: t.getZhi(),
      ganZhi: t.getGanZhi(),
      range: SHICHEN_TIME_RANGE[t.getZhi()] ?? '',
      luck: t.getTianShenLuck(), // '吉' | '凶'
      tianShen: t.getTianShen(),
      yi: t.getYi(),
      ji: t.getJi(),
    }));

    const jieQi = lunar.getJieQi();
    const festivals = [...solar.getFestivals(), ...lunar.getFestivals()].filter(Boolean);

    return {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      weekday: WEEKDAY_CN[solar.getWeek()] ?? '',
      lunarMonthDay: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      ganZhiLine: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInGanZhi()}月 ${lunar.getDayInGanZhi()}日`,
      zodiac: lunar.getYearShengXiao(),
      jieQi,
      festivals,
      yi: lunar.getDayYi(),
      ji: lunar.getDayJi(),
      chong: lunar.getDayChongDesc(),
      sha: lunar.getDaySha(),
      pengZuGan: lunar.getPengZuGan(),
      pengZuZhi: lunar.getPengZuZhi(),
      xiPos: lunar.getDayPositionXiDesc(),
      caiPos: lunar.getDayPositionCaiDesc(),
      fuPos: lunar.getDayPositionFuDesc(),
      taiPos: lunar.getDayPositionTai(),
      jianChu: lunar.getZhiXing(),
      tianShen: lunar.getDayTianShen(),
      tianShenLuck: lunar.getDayTianShenLuck(),
      naYin: lunar.getDayNaYin(),
      xiu: `${lunar.getXiu()}${lunar.getZheng()}${lunar.getAnimal()}（${lunar.getXiuLuck()}）`,
      shichenList,
    };
  }, [dateStr]);

  const activeShichen =
    info.shichenList[selectedShichenIdx] ?? info.shichenList[0];

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-4 pt-1 pb-6 gap-3.5">
      {/* 顶部日期切换栏 */}
      <div className="flex items-center justify-between gap-2 border-b border-stone-800/80 pb-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftDays(-1)}
            aria-label="前一天"
            className="p-1.5 border border-stone-800 text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <input
            type="date"
            value={dateStr}
            onChange={(e) => {
              if (e.target.value) setDateStr(e.target.value);
            }}
            className="bg-[#141210] border border-stone-800 focus:border-[#C8A96E] px-2.5 py-1 text-xs text-[#EFE9DC] tabular-nums focus:outline-none [color-scheme:dark]"
          />
          <button
            type="button"
            onClick={() => shiftDays(1)}
            aria-label="后一天"
            className="p-1.5 border border-stone-800 text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setDateStr(formatYmd(new Date()));
            setSelectedShichenIdx(getCurrentShichenIndex());
          }}
          disabled={isToday}
          className={`px-2.5 py-1 text-[11px] font-serif-cn tracking-[0.14em] border transition-colors cursor-pointer ${
            isToday
              ? 'border-stone-800 text-stone-600 cursor-default'
              : 'border-[#C8A96E]/55 text-[#E8CE96] bg-[#C8A96E]/12 hover:bg-[#C8A96E]/22'
          }`}
        >
          回到今日
        </button>
      </div>

      {/* 古典通胜主日历卡 */}
      <div className="relative overflow-hidden border border-[#C8A96E]/32 bg-gradient-to-b from-[#191410]/95 via-[#120F0D]/95 to-[#0D0B0A] p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span className="font-serif-cn text-5xl font-bold text-[#F5EFE4] leading-none tabular-nums">
              {String(info.day).padStart(2, '0')}
            </span>
            <div className="space-y-1">
              <p className="text-xs text-stone-300 tabular-nums">
                {info.year} 年 {info.month} 月 · {info.weekday}
              </p>
              <p className="font-serif-cn text-base font-semibold tracking-[0.14em] text-[#E8CE96]">
                农历 {info.lunarMonthDay}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span
              className={`font-serif-cn text-xs px-2 py-0.5 border ${
                info.tianShenLuck === '吉'
                  ? 'border-[#C8A96E]/65 text-[#F2D59B] bg-[#C8A96E]/15'
                  : 'border-stone-700 text-stone-300 bg-stone-800/40'
              }`}
            >
              {info.tianShen} · {info.tianShenLuck}日
            </span>
            <span className="text-[10.5px] text-stone-400">
              {info.jianChu}执位 · {info.naYin}
            </span>
          </div>
        </div>

        {/* 干支与节气 */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-stone-800/80 text-[11px]">
          <span className="font-serif-cn tracking-[0.14em] text-[#DFC186]/90">
            {info.ganZhiLine}（{info.zodiac}年）
          </span>
          {(info.jieQi || info.festivals.length > 0) && (
            <span className="px-2 py-0.5 border border-[#B64232]/55 bg-[#B64232]/15 text-[#E88B7D] text-[10px]">
              {[info.jieQi, ...info.festivals].filter(Boolean).slice(0, 2).join(' · ')}
            </span>
          )}
        </div>

        {/* 宜 / 忌 朱墨印章区 */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-start gap-2.5">
            <span className="shrink-0 w-7 h-7 flex items-center justify-center font-serif-cn text-sm font-bold border border-emerald-500/55 bg-emerald-950/45 text-emerald-300">
              宜
            </span>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {info.yi.length > 0 ? (
                info.yi.slice(0, 12).map((item) => (
                  <span
                    key={item}
                    className="text-xs text-stone-200 px-1.5 py-0.5 bg-white/[0.03] border border-stone-800/80"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-xs text-stone-500">诸事不宜</span>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="shrink-0 w-7 h-7 flex items-center justify-center font-serif-cn text-sm font-bold border border-[#B64232]/65 bg-[#B64232]/20 text-[#E88B7D]">
              忌
            </span>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {info.ji.length > 0 ? (
                info.ji.slice(0, 10).map((item) => (
                  <span
                    key={item}
                    className="text-xs text-stone-400 px-1.5 py-0.5 bg-white/[0.02] border border-stone-800/70"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-xs text-stone-500">无特殊禁忌</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 吉神方位与冲煞四格 */}
      <div className="grid grid-cols-3 border border-stone-800/85 bg-[#12100E]/90 divide-x divide-stone-800/80 text-center">
        {[
          { label: '财神方位', val: info.caiPos },
          { label: '喜神方位', val: info.xiPos },
          { label: '福神方位', val: info.fuPos },
        ].map((item) => (
          <div key={item.label} className="py-2.5 px-2 space-y-0.5">
            <p className="text-[10px] text-stone-500 inline-flex items-center gap-0.5">
              <Compass className="w-2.5 h-2.5 text-[#C8A96E]/75" />
              {item.label}
            </p>
            <p className="font-serif-cn text-sm font-semibold text-[#E8CE96]">{item.val}</p>
          </div>
        ))}
      </div>

      {/* 冲煞 / 星宿 / 胎神 / 彭祖百忌 */}
      <div className="border border-stone-800/85 bg-[#12100E]/90 divide-y divide-stone-800/70 text-xs">
        <div className="grid grid-cols-2 divide-x divide-stone-800/70">
          <div className="p-2.5 space-y-0.5">
            <p className="text-[10px] text-stone-500">日冲煞</p>
            <p className="text-stone-200">
              冲{info.chong} · 煞{info.sha}
            </p>
          </div>
          <div className="p-2.5 space-y-0.5">
            <p className="text-[10px] text-stone-500">二十八星宿</p>
            <p className="text-stone-200">{info.xiu}</p>
          </div>
        </div>
        <div className="p-2.5 space-y-0.5">
          <p className="text-[10px] text-stone-500">彭祖百忌</p>
          <p className="text-stone-300 leading-relaxed">
            {info.pengZuGan} · {info.pengZuZhi}
          </p>
        </div>
        <div className="p-2.5 flex items-center justify-between gap-2">
          <span className="text-[10px] text-stone-500 shrink-0">胎神占方</span>
          <span className="text-[11px] text-stone-300 truncate">{info.taiPos}</span>
        </div>
      </div>

      {/* 十二时辰吉凶速览（点击查看每时辰时宜/时忌） */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C8A96E]" />
            <span>十二时辰吉凶</span>
          </h3>
          <span className="text-[10.5px] text-stone-500">点选时辰看详宜忌</span>
        </div>

        <div className="grid grid-cols-6 gap-1">
          {info.shichenList.map((sc) => {
            const active = sc.idx === selectedShichenIdx;
            const isJi = sc.luck === '吉';
            return (
              <button
                key={sc.zhi}
                type="button"
                onClick={() => setSelectedShichenIdx(sc.idx)}
                className={`py-1.5 px-1 border text-center transition-all cursor-pointer ${
                  active
                    ? 'border-[#C8A96E]/85 bg-[#C8A96E]/18'
                    : 'border-stone-800/85 bg-[#12100E] hover:border-stone-700'
                }`}
              >
                <div className="font-serif-cn text-xs text-[#F2ECE0]">{sc.zhi}时</div>
                <div
                  className={`text-[10px] font-medium mt-0.5 ${
                    isJi ? 'text-[#E8CE96]' : 'text-stone-500'
                  }`}
                >
                  {sc.luck}
                </div>
              </button>
            );
          })}
        </div>

        {activeShichen && (
          <div className="border border-stone-800/85 bg-[#14110F] p-3 space-y-1.5 text-xs animate-fade-up">
            <div className="flex items-center justify-between">
              <span className="font-serif-cn text-[#E8CE96]">
                {activeShichen.zhi}时（{activeShichen.range}点 · {activeShichen.ganZhi}）
              </span>
              <span
                className={`text-[10.5px] px-1.5 py-0.5 border ${
                  activeShichen.luck === '吉'
                    ? 'border-[#C8A96E]/60 text-[#F2D59B]'
                    : 'border-stone-700 text-stone-400'
                }`}
              >
                {activeShichen.tianShen} · {activeShichen.luck}
              </span>
            </div>
            <p className="text-[11.5px] text-stone-300 leading-relaxed">
              <span className="text-emerald-300 mr-1.5">时宜</span>
              {activeShichen.yi.slice(0, 8).join(' · ') || '无'}
            </p>
            <p className="text-[11.5px] text-stone-400 leading-relaxed">
              <span className="text-[#E88B7D] mr-1.5">时忌</span>
              {activeShichen.ji.slice(0, 8).join(' · ') || '无'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
