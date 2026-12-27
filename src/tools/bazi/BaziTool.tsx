import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Copy,
  Check,
  Sparkles,
  Trash2,
  X,
  Compass,
  Clock,
  Layers,
} from 'lucide-react';
import type { ToolProps } from '../types';
import {
  buildBaziChart,
  buildLiuNianComment,
  WUXING_COLOR,
  type BaziProfile,
  type PillarInfo,
} from './baziEngine';
import { BirthPlacePicker } from '../../components/BirthPlacePicker';
import {
  getDefaultBirthPlace,
  type BirthPlaceValue,
} from '../../shared/chinaRegions';

const PROFILES_KEY = 'shunyi_bazi_profiles_v1';

const DEFAULT_PROFILE: BaziProfile = {
  id: 'default-sample',
  name: '示例命盘',
  gender: '男',
  birthDate: '1995-06-15',
  birthHour: 11,
  birthMinute: 30,
  birthPlace: '北京',
  longitude: 116.4,
  useTrueSolar: true,
};

function loadProfiles(): BaziProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BaziProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [DEFAULT_PROFILE];
}

export const BaziTool: React.FC<ToolProps> = ({ onRecord }) => {
  const [profiles, setProfiles] = useState<BaziProfile[]>(() => loadProfiles());
  const [activeId, setActiveId] = useState<string>(() => loadProfiles()[0].id);
  const [tab, setTab] = useState<'chart' | 'dayun' | 'report'>('chart');
  const [showSixPillars, setShowSixPillars] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  // 新建排盘弹窗状态
  const [modalOpen, setModalOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftGender, setDraftGender] = useState<'男' | '女'>('男');
  const [draftDate, setDraftDate] = useState('1995-06-15');
  const [draftHour, setDraftHour] = useState(11);
  const [draftMinute, setDraftMinute] = useState(30);
  const [draftPlace, setDraftPlace] = useState<BirthPlaceValue>(() => getDefaultBirthPlace());
  const [draftTrueSolar, setDraftTrueSolar] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  const activeProfile =
    profiles.find((p) => p.id === activeId) ?? profiles[0] ?? DEFAULT_PROFILE;

  const chart = useMemo(() => buildBaziChart(activeProfile), [activeProfile]);

  // 默认自动定位到当前年份所在大运与流年
  const currentYear = new Date().getFullYear();
  const [selectedDaYunIdx, setSelectedDaYunIdx] = useState<number>(0);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  useEffect(() => {
    const matchedIdx = chart.daYunList.findIndex(
      (d) => currentYear >= d.startYear && currentYear <= d.endYear
    );
    const nextIdx = matchedIdx >= 0 ? matchedIdx : 0;
    setSelectedDaYunIdx(nextIdx);
    const dy = chart.daYunList[nextIdx];
    if (dy) {
      const hasCurr = dy.liuNian.some((l) => l.year === currentYear);
      setSelectedYear(hasCurr ? currentYear : dy.liuNian[0]?.year ?? currentYear);
    }
  }, [chart, currentYear]);

  const activeDaYun = chart.daYunList[selectedDaYunIdx] ?? chart.daYunList[0] ?? null;
  const activeLiuNian =
    activeDaYun?.liuNian.find((l) => l.year === selectedYear) ??
    activeDaYun?.liuNian[0] ??
    null;

  // 若开启「六柱同屏」，将选中大运与流年拼在四柱右侧形成专业六柱表
  const displayColumns: PillarInfo[] = useMemo(() => {
    const base: PillarInfo[] = [...chart.pillars];
    if (showSixPillars && activeDaYun) {
      base.push({
        label: '大运',
        gan: activeDaYun.gan,
        zhi: activeDaYun.zhi,
        ganZhi: activeDaYun.ganZhi,
        ganWuXing: activeDaYun.ganWuXing,
        zhiWuXing: activeDaYun.zhiWuXing,
        shiShen: activeDaYun.ganShiShen,
        hideGan: [],
        diShi: activeDaYun.diShi,
        naYin: activeDaYun.naYin,
        xunKong: '—',
        shenSha: [],
      });
    }
    if (showSixPillars && activeLiuNian) {
      base.push({
        label: `${activeLiuNian.year}`,
        gan: activeLiuNian.gan,
        zhi: activeLiuNian.zhi,
        ganZhi: activeLiuNian.ganZhi,
        ganWuXing: activeLiuNian.ganWuXing,
        zhiWuXing: activeLiuNian.zhiWuXing,
        shiShen: activeLiuNian.ganShiShen,
        hideGan: [],
        diShi: '流年',
        naYin: activeLiuNian.naYin,
        xunKong: '—',
        shenSha: [],
      });
    }
    return base;
  }, [chart.pillars, showSixPillars, activeDaYun, activeLiuNian]);

  const openNewModal = () => {
    setDraftName('');
    setDraftGender(activeProfile.gender);
    setDraftDate(activeProfile.birthDate);
    setDraftHour(activeProfile.birthHour);
    setDraftMinute(activeProfile.birthMinute);
    setDraftPlace(getDefaultBirthPlace());
    setDraftTrueSolar(activeProfile.useTrueSolar);
    setModalOpen(true);
  };

  const handleSaveNewProfile = () => {
    const next: BaziProfile = {
      id: `bz-${Date.now()}`,
      name: draftName.trim() || `${draftGender}命 ${draftDate.slice(2, 7)}`,
      gender: draftGender,
      birthDate: draftDate,
      birthHour: draftHour,
      birthMinute: draftMinute,
      birthPlace: draftPlace.displayName,
      longitude: draftPlace.lon,
      useTrueSolar: draftTrueSolar,
    };
    const nextChart = buildBaziChart(next);
    setProfiles((prev) => [next, ...prev.slice(0, 11)]);
    setActiveId(next.id);
    setModalOpen(false);
    setTab('chart');

    onRecord({
      toolId: 'bazi',
      toolName: '问真八字',
      resultLabel: nextChart.pillars.map((p) => p.ganZhi).join(' '),
      resultBadge: `${nextChart.report.strengthLabel}·喜${nextChart.report.xiYong.join('')}`,
      tone: 'positive',
      question: next.name,
      detail: `${nextChart.genderTitle} · ${nextChart.report.dayMasterDesc} · ${nextChart.report.patternName}`,
    });
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const filtered = profiles.filter((p) => p.id !== id);
    setProfiles(filtered);
    if (activeId === id) setActiveId(filtered[0].id);
  };

  const handleCopyChart = async () => {
    const gzStr = chart.pillars.map((p) => p.ganZhi).join('  ');
    const lines = [
      `【顺意 · 问真八字 · ${activeProfile.name}（${chart.genderTitle}）】`,
      `公历：${chart.solarStr}（${activeProfile.birthPlace}${activeProfile.useTrueSolar ? ' · 真太阳时' : ''}）`,
      `农历：${chart.lunarStr}（属${chart.zodiac}）`,
      `四柱：${gzStr}`,
      `日主：${chart.report.dayMasterDesc}（${chart.report.strengthLabel} · ${chart.report.patternName}）`,
      `喜用神：${chart.report.xiYong.join('、')}  |  忌神：${chart.report.jiShen.join('、')}`,
      `起运：${chart.startYunDesc}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-3.5 pt-1 pb-6 space-y-3">
      {/* 顶部命例栏 + 复制 + 新排盘 */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0">
          {profiles.map((p) => {
            const isCurr = p.id === activeProfile.id;
            return (
              <div
                key={p.id}
                className={`shrink-0 inline-flex items-center border transition-colors ${
                  isCurr
                    ? 'border-[#C8A96E]/80 bg-[#C8A96E]/15 text-[#F4EFE4]'
                    : 'border-stone-800 bg-[#12100E] text-stone-400 hover:text-stone-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(p.id)}
                  className="px-2.5 py-1 text-xs font-serif-cn tracking-[0.12em] cursor-pointer"
                >
                  {p.name}
                </button>
                {profiles.length > 1 && isCurr && (
                  <button
                    type="button"
                    onClick={() => handleDeleteProfile(p.id)}
                    aria-label="删除命例"
                    className="pr-1.5 text-stone-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyChart}
            className="px-2 py-1 border border-stone-800 bg-[#12100E] text-[11px] text-stone-300 hover:text-[#DFC186] inline-flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-[#DFC186]" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? '已复制' : '复制'}</span>
          </button>
          <button
            type="button"
            onClick={openNewModal}
            className="px-2.5 py-1 border border-[#C8A96E]/70 bg-[#C8A96E]/15 text-[11px] text-[#E8CE96] hover:bg-[#C8A96E]/25 inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>排盘</span>
          </button>
        </div>
      </div>

      {/* 命主基础信息头（真太阳时 / 农历 / 生肖 / 起运） */}
      <div className="border border-[#C8A96E]/30 bg-[#14110F]/95 px-3 py-2.5 space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-serif-cn text-xs font-semibold px-1.5 py-0.5 border border-[#C8A96E]/60 bg-[#C8A96E]/15 text-[#E8CE96]">
              {chart.genderTitle}
            </span>
            <span className="font-serif-cn text-sm font-semibold text-[#F4EFE4] tracking-[0.12em]">
              {chart.report.dayMasterDesc}
            </span>
          </div>
          <span className="text-[11px] text-[#DFC186] font-serif-cn">
            属{chart.zodiac} · {chart.report.patternName}
          </span>
        </div>
        <div className="text-[10.5px] text-stone-400 flex flex-wrap items-center gap-x-3 gap-y-0.5">
          <span>
            {activeProfile.useTrueSolar ? '真太阳时' : '公历'}：{chart.solarStr}
          </span>
          <span>地点：{activeProfile.birthPlace}</span>
        </div>
        <div className="text-[10.5px] text-stone-500 flex flex-wrap items-center justify-between gap-1">
          <span>农历：{chart.lunarStr}</span>
          <span className="text-[#C8A96E]/80">{chart.startYunDesc}</span>
        </div>
      </div>

      {/* 三大核心视图切换：基本排盘 / 大运流年 / 命理详批 */}
      <div className="grid grid-cols-3 border border-stone-800/90 bg-[#110F0D]">
        {[
          { id: 'chart', label: '基本排盘', Icon: Layers },
          { id: 'dayun', label: '大运流年', Icon: Clock },
          { id: 'report', label: '命理详批', Icon: Sparkles },
        ].map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as 'chart' | 'dayun' | 'report')}
              className={`py-2 text-xs font-serif-cn tracking-[0.16em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#C8A96E]/18 text-[#F4EFE4] border-b-2 border-[#C8A96E]'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 视图 1：问真专业四柱/六柱排盘表 */}
      {tab === 'chart' && (
        <div className="space-y-3 animate-fade-up">
          {/* 四柱 / 六柱（含大运流年）切换 */}
          <div className="flex items-center justify-between text-[11px] text-stone-400 px-0.5">
            <span>
              {showSixPillars && activeDaYun && activeLiuNian
                ? `六柱同屏：原局 + ${activeDaYun.ganZhi}运 + ${activeLiuNian.year}年`
                : '原局四柱专业盘'}
            </span>
            <button
              type="button"
              onClick={() => setShowSixPillars((v) => !v)}
              className="text-[#DFC186] hover:underline cursor-pointer"
            >
              {showSixPillars ? '仅看四柱' : '叠入大运流年'}
            </button>
          </div>

          {/* 问真风专业表格 */}
          <div className="border border-[#C8A96E]/35 bg-[#12100E] overflow-x-auto">
            <table className="w-full text-center border-collapse table-fixed">
              <thead>
                <tr className="border-b border-stone-800/90 bg-[#181411] text-[10.5px] text-stone-400">
                  <th className="w-11 py-2 font-normal border-r border-stone-800/70">日期</th>
                  {displayColumns.map((col, idx) => (
                    <th
                      key={`${col.label}-${idx}`}
                      className={`py-2 font-serif-cn font-medium ${
                        idx === 2
                          ? 'text-[#E8CE96] bg-[#C8A96E]/10'
                          : idx >= 4
                            ? 'text-[#C8A96E]/90 bg-[#1B1712]'
                            : 'text-stone-300'
                      }`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/70 text-[11px]">
                {/* 主星（十神） */}
                <tr>
                  <td className="py-1.5 text-[10px] text-stone-500 border-r border-stone-800/70">主星</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 text-[10.5px] ${
                        idx === 2 ? 'text-[#E8CE96] font-semibold bg-[#C8A96E]/08' : 'text-stone-300'
                      }`}
                    >
                      {col.shiShen}
                    </td>
                  ))}
                </tr>

                {/* 天干 */}
                <tr>
                  <td className="py-2 text-[10px] text-stone-500 border-r border-stone-800/70">天干</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-2 font-serif-cn text-xl font-bold ${
                        idx === 2 ? 'bg-[#C8A96E]/08' : ''
                      }`}
                      style={{ color: WUXING_COLOR[col.ganWuXing].text }}
                    >
                      {col.gan}
                    </td>
                  ))}
                </tr>

                {/* 地支 */}
                <tr>
                  <td className="py-2 text-[10px] text-stone-500 border-r border-stone-800/70">地支</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-2 font-serif-cn text-xl font-bold ${
                        idx === 2 ? 'bg-[#C8A96E]/08' : ''
                      }`}
                      style={{ color: WUXING_COLOR[col.zhiWuXing].text }}
                    >
                      {col.zhi}
                    </td>
                  ))}
                </tr>

                {/* 藏干 */}
                <tr>
                  <td className="py-2 text-[10px] text-stone-500 border-r border-stone-800/70 align-top">藏干</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 align-top ${idx === 2 ? 'bg-[#C8A96E]/08' : ''}`}
                    >
                      {col.hideGan.length > 0 ? (
                        <div className="space-y-0.5">
                          {col.hideGan.map((hg, hIdx) => (
                            <div
                              key={hIdx}
                              className="text-[10px] leading-tight flex flex-col items-center"
                            >
                              <span style={{ color: WUXING_COLOR[hg.wuXing].text }}>
                                {hg.gan}
                                <span className="text-stone-500 text-[9px] ml-0.5">
                                  {hg.shiShen.slice(0, 2)}
                                </span>
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-600">—</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* 星运（十二长生） */}
                <tr>
                  <td className="py-1.5 text-[10px] text-stone-500 border-r border-stone-800/70">星运</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 text-[10.5px] text-stone-300 ${
                        idx === 2 ? 'bg-[#C8A96E]/08' : ''
                      }`}
                    >
                      {col.diShi}
                    </td>
                  ))}
                </tr>

                {/* 纳音 */}
                <tr>
                  <td className="py-1.5 text-[10px] text-stone-500 border-r border-stone-800/70">纳音</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 text-[9.5px] text-stone-400 ${
                        idx === 2 ? 'bg-[#C8A96E]/08' : ''
                      }`}
                    >
                      {col.naYin || '—'}
                    </td>
                  ))}
                </tr>

                {/* 空亡 */}
                <tr>
                  <td className="py-1.5 text-[10px] text-stone-500 border-r border-stone-800/70">空亡</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 text-[10px] text-stone-400 ${
                        idx === 2 ? 'bg-[#C8A96E]/08' : ''
                      }`}
                    >
                      {col.xunKong}
                    </td>
                  ))}
                </tr>

                {/* 神煞 */}
                <tr>
                  <td className="py-2 text-[10px] text-stone-500 border-r border-stone-800/70 align-top">神煞</td>
                  {displayColumns.map((col, idx) => (
                    <td
                      key={idx}
                      className={`py-1.5 align-top ${idx === 2 ? 'bg-[#C8A96E]/08' : ''}`}
                    >
                      {col.shenSha.length > 0 ? (
                        <div className="space-y-0.5">
                          {col.shenSha.map((s) => (
                            <p key={s} className="text-[9.5px] leading-tight text-[#DFC186]/85">
                              {s}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-600">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* 胎元 / 胎息 / 命宫 / 身宫 */}
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { k: '胎元', v: chart.extras.taiYuan },
              { k: '胎息', v: chart.extras.taiXi },
              { k: '命宫', v: chart.extras.mingGong },
              { k: '身宫', v: chart.extras.shenGong },
            ].map((item) => (
              <div
                key={item.k}
                className="border border-stone-800/80 bg-[#12100E] py-1.5 text-center"
              >
                <p className="text-[9.5px] text-stone-500">{item.k}</p>
                <p className="font-serif-cn text-xs text-[#E8CE96] mt-0.5">{item.v}</p>
              </div>
            ))}
          </div>

          {/* 五行力量分布 + 旺衰喜用速览 */}
          <div className="border border-stone-800/90 bg-[#13110F] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-serif-cn text-xs tracking-[0.16em] text-[#DFC186]">
                五行能量与喜用神
              </span>
              <span className="text-[11px] text-stone-300">
                {chart.report.strengthLabel}（生扶 {chart.report.strengthScore}%）
              </span>
            </div>

            <div className="space-y-1.5">
              {chart.wuXingStats.map((st) => {
                const c = WUXING_COLOR[st.element];
                const isXi = chart.report.xiYong.includes(st.element);
                return (
                  <div key={st.element} className="flex items-center gap-2 text-[11px]">
                    <span className="w-6 font-serif-cn font-semibold" style={{ color: c.text }}>
                      {st.element}
                    </span>
                    <div className="flex-1 h-2 bg-stone-900 overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{ width: `${Math.max(4, st.percent)}%`, backgroundColor: c.bar }}
                      />
                    </div>
                    <span className="w-8 text-right tabular-nums text-stone-400">
                      {st.percent}%
                    </span>
                    <span className="w-8 text-center text-[9.5px]">
                      {isXi ? (
                        <span className="px-1 py-0.5 border border-[#C8A96E]/60 text-[#E8CE96]">
                          喜用
                        </span>
                      ) : (
                        <span className="text-stone-600">{st.count}字</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1.5 border-t border-stone-800/80 text-[11px]">
              <div>
                <span className="text-stone-500">喜用神：</span>
                <span className="text-[#E8CE96] font-semibold">
                  {chart.report.xiYong.join(' · ')}
                </span>
              </div>
              <div>
                <span className="text-stone-500">忌神：</span>
                <span className="text-stone-300">{chart.report.jiShen.join(' · ')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 视图 2：大运流年交互盘 */}
      {tab === 'dayun' && (
        <div className="space-y-3 animate-fade-up">
          {/* 大运横向步运条 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-stone-400">
              <span>选择十年大运</span>
              <span className="text-[#C8A96E]/80">{chart.startYunDesc}</span>
            </div>
            <div className="flex items-stretch gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {chart.daYunList.map((dy, idx) => {
                const active = idx === selectedDaYunIdx;
                return (
                  <button
                    key={dy.index}
                    type="button"
                    onClick={() => {
                      setSelectedDaYunIdx(idx);
                      setSelectedYear(dy.liuNian[0]?.year ?? currentYear);
                    }}
                    className={`shrink-0 w-[62px] py-2 px-1 border text-center transition-all cursor-pointer ${
                      active
                        ? 'border-[#C8A96E] bg-[#C8A96E]/18'
                        : 'border-stone-800/90 bg-[#12100E] hover:border-stone-700'
                    }`}
                  >
                    <p className="text-[9.5px] text-stone-400 tabular-nums">{dy.startYear}</p>
                    <p className="text-[9px] text-stone-500">{dy.startAge}岁</p>
                    <p
                      className="font-serif-cn text-base font-bold leading-tight mt-1"
                      style={{ color: WUXING_COLOR[dy.ganWuXing].text }}
                    >
                      {dy.gan}
                    </p>
                    <p
                      className="font-serif-cn text-base font-bold leading-tight"
                      style={{ color: WUXING_COLOR[dy.zhiWuXing].text }}
                    >
                      {dy.zhi}
                    </p>
                    <p className="text-[9.5px] text-[#DFC186]/85 mt-1">{dy.ganShiShen}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 当前大运下 10 个流年方格 */}
          {activeDaYun && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-stone-400">
                <span>
                  「{activeDaYun.ganZhi}」大运流年（{activeDaYun.startYear}–{activeDaYun.endYear}）
                </span>
                <span className="text-stone-500">星运：{activeDaYun.diShi}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {activeDaYun.liuNian.map((ln) => {
                  const active = ln.year === activeLiuNian?.year;
                  const isNow = ln.year === currentYear;
                  return (
                    <button
                      key={ln.year}
                      type="button"
                      onClick={() => setSelectedYear(ln.year)}
                      className={`py-2 px-1 border text-center transition-all cursor-pointer relative ${
                        active
                          ? 'border-[#C8A96E] bg-[#C8A96E]/20'
                          : 'border-stone-800/80 bg-[#12100E] hover:border-stone-700'
                      }`}
                    >
                      {isNow && (
                        <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#E67B6B]" />
                      )}
                      <p className="text-[10px] text-stone-400 tabular-nums">{ln.year}</p>
                      <p className="font-serif-cn text-sm font-semibold mt-0.5">
                        <span style={{ color: WUXING_COLOR[ln.ganWuXing].text }}>{ln.gan}</span>
                        <span style={{ color: WUXING_COLOR[ln.zhiWuXing].text }}>{ln.zhi}</span>
                      </p>
                      <p className="text-[9px] text-stone-500 mt-0.5">{ln.ganShiShen}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 岁运联动批断卡 */}
          <div className="border border-[#C8A96E]/40 bg-[#15120F] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                岁运并临简批
              </span>
              {activeLiuNian && (
                <span className="text-[10.5px] text-stone-400">
                  {activeLiuNian.year} · {activeLiuNian.age}岁 · {activeLiuNian.naYin}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-stone-200/95 font-serif-cn">
              {buildLiuNianComment(chart, activeDaYun, activeLiuNian)}
            </p>
          </div>
        </div>
      )}

      {/* 视图 3：命理详批报告 */}
      {tab === 'report' && (
        <div className="space-y-2.5 animate-fade-up">
          {[
            { title: '命局格局与性格底色', body: chart.report.personality },
            { title: '事业发展与财富趋势', body: chart.report.careerWealth },
            { title: '感情婚姻与人际相处', body: chart.report.loveMarriage },
            { title: '五行调养与健康提示', body: chart.report.healthTip },
          ].map((sec) => (
            <div
              key={sec.title}
              className="border border-stone-800/90 bg-[#13110F] p-3.5 space-y-1.5"
            >
              <p className="font-serif-cn text-xs tracking-[0.18em] text-[#DFC186] flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>{sec.title}</span>
              </p>
              <p className="text-xs leading-relaxed text-stone-300/95">{sec.body}</p>
            </div>
          ))}

          {/* 喜用开运指南 */}
          <div className="border border-[#C8A96E]/40 bg-[#161310] p-3.5 space-y-2">
            <p className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
              喜用神开运指南（喜 {chart.report.xiYong.join(' · ')}）
            </p>
            <div className="space-y-1.5 text-xs text-stone-300">
              <p>
                <span className="text-stone-500">幸运色系：</span>
                {chart.report.luckyColors}
              </p>
              <p>
                <span className="text-stone-500">吉利方位：</span>
                {chart.report.luckyDirections}
              </p>
              <p>
                <span className="text-stone-500">适配行业：</span>
                {chart.report.luckyIndustries}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 新建八字排盘弹窗 */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm border border-[#C8A96E]/45 bg-[#151210] p-4 space-y-3 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2">
              <span className="font-serif-cn text-sm tracking-[0.2em] text-[#E8CE96]">
                问真八字 · 新建排盘
              </span>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-stone-500 hover:text-stone-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[11px] text-stone-400 mb-1">命主称呼（选填）</label>
                <input
                  type="text"
                  maxLength={14}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="如：本人、小李"
                  className="w-full px-3 py-2 bg-[#0E0C0A] border border-stone-800 text-[#F4EFE4] focus:outline-none focus:border-[#C8A96E]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-stone-400 mb-1">性别（决定大运顺逆）</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['男', '女'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setDraftGender(g)}
                      className={`py-2 border font-serif-cn tracking-[0.2em] cursor-pointer ${
                        draftGender === g
                          ? 'border-[#C8A96E] bg-[#C8A96E]/18 text-[#F4EFE4]'
                          : 'border-stone-800 bg-[#0E0C0A] text-stone-400'
                      }`}
                    >
                      {g === '男' ? '乾造（男）' : '坤造（女）'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-stone-400 mb-1">公历出生日期</label>
                <input
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0E0C0A] border border-stone-800 text-[#F4EFE4] focus:outline-none focus:border-[#C8A96E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-stone-400 mb-1">出生小时</label>
                  <select
                    value={draftHour}
                    onChange={(e) => setDraftHour(Number(e.target.value))}
                    className="w-full px-2.5 py-2 bg-[#0E0C0A] border border-stone-800 text-[#F4EFE4] focus:outline-none focus:border-[#C8A96E]"
                  >
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')} 时
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-stone-400 mb-1">出生分钟</label>
                  <select
                    value={draftMinute}
                    onChange={(e) => setDraftMinute(Number(e.target.value))}
                    className="w-full px-2.5 py-2 bg-[#0E0C0A] border border-stone-800 text-[#F4EFE4] focus:outline-none focus:border-[#C8A96E]"
                  >
                    {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                      <option key={m} value={m}>
                        {String(m).padStart(2, '0')} 分
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <BirthPlacePicker value={draftPlace} onChange={setDraftPlace} />

              <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draftTrueSolar}
                  onChange={(e) => setDraftTrueSolar(e.target.checked)}
                  className="accent-[#C8A96E]"
                />
                <span className="text-[11px] text-stone-300">
                  启用天文真太阳时校正（推荐，依出生地经度自动换算）
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-800">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-2 text-xs border border-stone-800 text-stone-400 cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveNewProfile}
                className="px-4 py-2 text-xs border border-[#C8A96E] bg-[#C8A96E]/20 text-[#F4EFE4] font-serif-cn tracking-[0.18em] cursor-pointer"
              >
                立即排盘
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
