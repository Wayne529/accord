import React, { useState, useMemo, useEffect } from 'react';
import { astro } from 'iztro';
import {
  Plus,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Grid2x2,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
} from 'lucide-react';
import type { ToolProps } from '../types';
import {
  ZiweiChart,
  type HoroscopeScope,
  type ChartViewMode,
  type SolarDisplayMeta,
} from './ZiweiChart';
import {
  analyzeAstrolabe,
  analyzeSinglePalace,
  exportAstrolabeText,
  type ZiweiProfile,
} from './ziweiAnalyzer';
import {
  BIRTH_CITIES,
  HOUR_SLOTS,
  computeTrueSolarTime,
  timeIndexToDefaultHour,
} from './trueSolarTime';

const PROFILES_KEY = 'shunyi_ziwei_profiles_v1';

const DEFAULT_PROFILE: ZiweiProfile = {
  id: 'default-1',
  name: '示例命盘',
  calendarType: 'solar',
  date: '1995-06-15',
  timeIndex: 6,
  birthHour: 12,
  birthMinute: 30,
  birthCity: '北京',
  birthLongitude: 116.4,
  useTrueSolarTime: true,
  gender: '男',
  isLeapMonth: false,
};

const LUNAR_MONTH_LABELS = [
  '正月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '冬月',
  '腊月',
];

function loadProfiles(): ZiweiProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEFAULT_PROFILE];
  } catch {
    return [DEFAULT_PROFILE];
  }
}

type AnalysisSubTab = 'yearly' | 'pattern' | 'dimensions';

export const ZiweiTool: React.FC<ToolProps> = ({ onRecord }) => {
  const [profiles, setProfiles] = useState<ZiweiProfile[]>(loadProfiles);
  const [activeId, setActiveId] = useState<string>(() => loadProfiles()[0].id);
  const [showFormModal, setShowFormModal] = useState(false);

  // 弹窗表单状态（1小时颗粒度 + 分钟微调 + 出生地点 + 真太阳时）
  const [formName, setFormName] = useState('');
  const [formCalendar, setFormCalendar] = useState<'solar' | 'lunar'>('solar');
  const [formDate, setFormDate] = useState('1995-06-15');
  const [formHour, setFormHour] = useState(12);
  const [formMinute, setFormMinute] = useState(30);
  const [formCity, setFormCity] = useState('北京');
  const [formLongitude, setFormLongitude] = useState(116.4);
  const [formUseTrueSolar, setFormUseTrueSolar] = useState(true);
  const [formGender, setFormGender] = useState<'男' | '女'>('男');
  const [formLeap, setFormLeap] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 视图、选宫、图显模式与四层运限时间轴状态
  const [viewMode, setViewMode] = useState<'chart' | 'analysis'>('chart');
  const [analysisTab, setAnalysisTab] = useState<AnalysisSubTab>('yearly');
  const [chartMode, setChartMode] = useState<ChartViewMode>('sanhe');
  const [scope, setScope] = useState<HoroscopeScope>('origin');
  const nowDate = new Date();
  const [targetYear, setTargetYear] = useState<number>(() => nowDate.getFullYear());
  const [targetMonth, setTargetMonth] = useState<number>(() => nowDate.getMonth() + 1);
  const [targetDay, setTargetDay] = useState<number>(() => Math.min(30, nowDate.getDate()));
  const [selectedPalaceIndex, setSelectedPalaceIndex] = useState<number | null>(null);
  const [palaceSheetOpen, setPalaceSheetOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      // ignore storage quota errors
    }
  }, [profiles]);

  const activeProfile =
    profiles.find((p) => p.id === activeId) ?? profiles[0] ?? DEFAULT_PROFILE;

  const activeSolar = useMemo(() => {
    const h = activeProfile.birthHour ?? timeIndexToDefaultHour(activeProfile.timeIndex);
    const m = activeProfile.birthMinute ?? 30;
    const lon = activeProfile.birthLongitude ?? 116.4;
    const enabled =
      activeProfile.calendarType === 'solar' && (activeProfile.useTrueSolarTime ?? true);
    return computeTrueSolarTime(activeProfile.date, h, m, lon, enabled);
  }, [activeProfile]);

  const solarMeta: SolarDisplayMeta | undefined = useMemo(() => {
    if (activeProfile.calendarType !== 'solar') return undefined;
    return {
      clockText: `${activeSolar.clockDate} ${activeSolar.clockTime}`,
      trueSolarText: `${activeSolar.trueSolarDate} ${activeSolar.trueSolarTime}`,
      city: activeProfile.birthCity ?? '北京',
      useTrueSolar: activeProfile.useTrueSolarTime ?? true,
    };
  }, [activeProfile, activeSolar]);

  const astrolabe = useMemo(() => {
    try {
      if (activeProfile.calendarType === 'lunar') {
        return astro.byLunar(
          activeProfile.date,
          activeProfile.timeIndex,
          activeProfile.gender,
          Boolean(activeProfile.isLeapMonth),
          true,
          'zh-CN'
        );
      }
      return astro.bySolar(
        activeSolar.trueSolarDate,
        activeSolar.timeIndex,
        activeProfile.gender,
        true,
        'zh-CN'
      );
    } catch {
      return astro.bySolar('1995-06-15', 6, '男', true, 'zh-CN');
    }
  }, [activeProfile, activeSolar]);

  // 按起限岁数排序的 12 个大限，用于文墨专业版底部交互时间轴
  const birthYear = useMemo(() => {
    const y = parseInt(astrolabe.solarDate.split('-')[0] ?? '1995', 10);
    return Number.isFinite(y) ? y : 1995;
  }, [astrolabe]);

  const decadalSteps = useMemo(() => {
    return [...astrolabe.palaces]
      .sort((a, b) => a.decadal.range[0] - b.decadal.range[0])
      .map((p) => ({
        index: p.index,
        palaceName: p.name,
        stemBranch: `${p.heavenlyStem}${p.earthlyBranch}`,
        startAge: p.decadal.range[0],
        endAge: p.decadal.range[1],
        startYear: birthYear + p.decadal.range[0] - 1,
        endYear: birthYear + p.decadal.range[1] - 1,
      }));
  }, [astrolabe, birthYear]);

  const currentNominalAge = Math.max(1, targetYear - birthYear + 1);
  const activeDecadalStep = useMemo(() => {
    return (
      decadalSteps.find(
        (d) => currentNominalAge >= d.startAge && currentNominalAge <= d.endAge
      ) ?? decadalSteps[0]
    );
  }, [decadalSteps, currentNominalAge]);

  const yearlyStepsInDecadal = useMemo(() => {
    if (!activeDecadalStep) return [];
    const list: Array<{ year: number; age: number }> = [];
    for (let y = activeDecadalStep.startYear; y <= activeDecadalStep.endYear; y++) {
      list.push({ year: y, age: y - birthYear + 1 });
    }
    return list;
  }, [activeDecadalStep, birthYear]);

  // 弹窗内实时真太阳时预览
  const formSolarPreview = useMemo(() => {
    return computeTrueSolarTime(
      formDate.trim().replace(/\//g, '-'),
      formHour,
      formMinute,
      formLongitude,
      formCalendar === 'solar' && formUseTrueSolar
    );
  }, [formDate, formHour, formMinute, formLongitude, formCalendar, formUseTrueSolar]);

  const soulIndex = useMemo(() => {
    const p = astrolabe.palaces.find((item) => item.name === '命宫');
    return p ? p.index : 0;
  }, [astrolabe]);

  const effectiveSelectedIndex = selectedPalaceIndex ?? soulIndex;

  const singlePalaceInfo = useMemo(
    () => analyzeSinglePalace(astrolabe, effectiveSelectedIndex),
    [astrolabe, effectiveSelectedIndex]
  );

  const fullAnalysis = useMemo(
    () => analyzeAstrolabe(astrolabe, targetYear),
    [astrolabe, targetYear]
  );

  const handleOpenNewForm = () => {
    setFormName('');
    setFormCalendar('solar');
    setFormDate('1996-08-18');
    setFormHour(13);
    setFormMinute(30);
    setFormCity('北京');
    setFormLongitude(116.4);
    setFormUseTrueSolar(true);
    setFormGender('男');
    setFormLeap(false);
    setFormError(null);
    setShowFormModal(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedDate = formDate.trim().replace(/\//g, '-');
    if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(normalizedDate)) {
      setFormError('请输入有效日期（如 1995-06-15）');
      return;
    }

    const preview = computeTrueSolarTime(
      normalizedDate,
      formHour,
      formMinute,
      formLongitude,
      formCalendar === 'solar' && formUseTrueSolar
    );

    try {
      if (formCalendar === 'lunar') {
        astro.byLunar(normalizedDate, preview.timeIndex, formGender, formLeap, true, 'zh-CN');
      } else {
        astro.bySolar(preview.trueSolarDate, preview.timeIndex, formGender, true, 'zh-CN');
      }
    } catch {
      setFormError('该生辰日期无效（如农历闰月不匹配），请检查后重试');
      return;
    }

    const newProfile: ZiweiProfile = {
      id: `p-${Date.now()}`,
      name: formName.trim() || `${formGender}命`,
      calendarType: formCalendar,
      date: normalizedDate,
      timeIndex: preview.timeIndex,
      birthHour: formHour,
      birthMinute: formMinute,
      birthCity: formCity,
      birthLongitude: formLongitude,
      useTrueSolarTime: formCalendar === 'solar' ? formUseTrueSolar : false,
      gender: formGender,
      isLeapMonth: formCalendar === 'lunar' ? formLeap : false,
    };

    setProfiles((prev) => [newProfile, ...prev]);
    setActiveId(newProfile.id);
    setSelectedPalaceIndex(null);
    setShowFormModal(false);

    onRecord({
      toolId: 'ziwei',
      toolName: '紫微盘',
      resultLabel: newProfile.name,
      resultBadge: `${newProfile.gender} · ${formCity}`,
      tone: 'positive',
      detail: `${preview.trueSolarDate} ${preview.trueSolarTime} (${preview.shichenLabel})`,
    });
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    if (activeId === id && next[0]) {
      setActiveId(next[0].id);
      setSelectedPalaceIndex(null);
    }
  };

  const handleCopyText = async () => {
    const text = exportAstrolabeText(astrolabe, activeProfile.name, targetYear);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const yf = fullAnalysis.yearlyForecast;

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col w-full max-w-md mx-auto px-2.5 pt-0.5 pb-1.5 gap-1.5">
      {/* 顶部极简合并单行控制栏（命例切换 + 复制 + 排盘 + 深度解盘入口，最大化释放下方排盘高度） */}
      <div className="shrink-0 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0">
          {profiles.map((p) => {
            const active = p.id === activeProfile.id;
            return (
              <div
                key={p.id}
                className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] border transition-colors ${
                  active
                    ? 'border-[#C8A96E]/70 text-[#E8CE96] bg-[#C8A96E]/10'
                    : 'border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(p.id);
                    setSelectedPalaceIndex(null);
                  }}
                  className="cursor-pointer truncate max-w-[76px]"
                >
                  {p.name}
                </button>
                {profiles.length > 1 && active && (
                  <button
                    type="button"
                    onClick={() => handleDeleteProfile(p.id)}
                    aria-label="删除档案"
                    className="text-stone-500 hover:text-red-400 ml-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === 'chart' ? 'analysis' : 'chart'))}
            className={`inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 border transition-colors cursor-pointer ${
              viewMode === 'analysis'
                ? 'border-[#C8A96E]/80 text-[#E8CE96] bg-[#C8A96E]/18'
                : 'border-stone-800 text-stone-300 hover:text-[#DFC186]'
            }`}
          >
            {viewMode === 'chart' ? (
              <>
                <Sparkles className="w-3 h-3 text-[#DFC186]" />
                <span>深度解盘</span>
              </>
            ) : (
              <>
                <Grid2x2 className="w-3 h-3 text-[#DFC186]" />
                <span>返回命盘</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            title="复制专业命盘文本"
            className="inline-flex items-center gap-0.5 text-[10.5px] text-stone-400 hover:text-[#DFC186] px-1.5 py-0.5 border border-stone-800 transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenNewForm}
            className="inline-flex items-center gap-0.5 text-[10.5px] text-[#DFC186] hover:text-[#F5E1B8] px-2 py-0.5 border border-[#C8A96E]/55 bg-[#C8A96E]/12 transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>排盘</span>
          </button>
        </div>
      </div>

      {/* 主展示区：十二宫方盘（竖方形宫格+流年时间轴无空隙撑满整屏）OR 深度解盘报告 */}
      {viewMode === 'chart' ? (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* 4x4 十二宫盘：flex-1 吃满剩余全部竖向空间，每格呈文墨专业版竖方形 */}
          <div className="flex-1 min-h-0 flex flex-col">
            <ZiweiChart
              astrolabe={astrolabe}
              profileName={activeProfile.name}
              selectedIndex={effectiveSelectedIndex}
              onSelectPalace={setSelectedPalaceIndex}
              scope={scope}
              chartMode={chartMode}
              targetDate={{ year: targetYear, month: targetMonth, day: targetDay }}
              solarMeta={solarMeta}
            />
          </div>

          {/* 紧贴方盘底部的四层运限时间轴（大限 / 流年 / 流月 / 流日，零空隙衔接） */}
          <div className="shrink-0 border-x border-b border-stone-800/90 bg-[#110F0D]/95 divide-y divide-stone-800/75 text-[10px]">
            {/* Row 1: 大限 */}
            <div className="flex items-stretch">
              <button
                type="button"
                onClick={() => setScope('decadal')}
                className={`shrink-0 w-9 py-1 text-center border-r border-stone-800/80 font-serif-cn cursor-pointer ${
                  scope === 'decadal' ? 'text-[#E8CE96] bg-[#C8A96E]/12' : 'text-stone-400'
                }`}
              >
                大限
              </button>
              <div className="flex-1 flex items-center overflow-x-auto no-scrollbar divide-x divide-stone-800/60">
                {decadalSteps.map((d) => {
                  const active =
                    scope !== 'origin' && activeDecadalStep?.index === d.index;
                  return (
                    <button
                      key={d.index}
                      type="button"
                      onClick={() => {
                        setTargetYear(d.startYear);
                        setScope('decadal');
                        setSelectedPalaceIndex(d.index);
                      }}
                      className={`shrink-0 px-2 py-0.5 text-center leading-tight cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#C8A96E]/18 text-[#F2D59B]'
                          : 'text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <div className="tabular-nums text-[9px]">
                        {d.startAge}~{d.endAge}
                      </div>
                      <div className="text-[8.5px] text-stone-500">
                        {d.stemBranch}限
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: 流年 */}
            <div className="flex items-stretch">
              <button
                type="button"
                onClick={() => setScope('yearly')}
                className={`shrink-0 w-9 py-1 text-center border-r border-stone-800/80 font-serif-cn cursor-pointer ${
                  scope === 'yearly' ? 'text-sky-300 bg-sky-950/35' : 'text-stone-400'
                }`}
              >
                流年
              </button>
              <div className="flex-1 flex items-center overflow-x-auto no-scrollbar divide-x divide-stone-800/60">
                {yearlyStepsInDecadal.map((item) => {
                  const active =
                    (scope === 'yearly' || scope === 'monthly' || scope === 'daily') &&
                    targetYear === item.year;
                  return (
                    <button
                      key={item.year}
                      type="button"
                      onClick={() => {
                        setTargetYear(item.year);
                        setScope('yearly');
                      }}
                      className={`shrink-0 px-2 py-0.5 text-center leading-tight cursor-pointer transition-colors ${
                        active
                          ? 'bg-sky-950/55 text-sky-200'
                          : 'text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <div className="tabular-nums text-[9px]">{item.year}</div>
                      <div className="text-[8.5px] text-stone-500">{item.age}岁</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: 流月 */}
            <div className="flex items-stretch">
              <button
                type="button"
                onClick={() => setScope('monthly')}
                className={`shrink-0 w-9 py-1 text-center border-r border-stone-800/80 font-serif-cn cursor-pointer ${
                  scope === 'monthly' ? 'text-emerald-300 bg-emerald-950/35' : 'text-stone-400'
                }`}
              >
                流月
              </button>
              <div className="flex-1 flex items-center overflow-x-auto no-scrollbar divide-x divide-stone-800/60">
                {LUNAR_MONTH_LABELS.map((label, idx) => {
                  const mNum = idx + 1;
                  const active =
                    (scope === 'monthly' || scope === 'daily') && targetMonth === mNum;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setTargetMonth(mNum);
                        setScope('monthly');
                      }}
                      className={`shrink-0 px-2 py-1 text-[9.5px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-emerald-950/55 text-emerald-200'
                          : 'text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 4: 流日 */}
            <div className="flex items-stretch">
              <button
                type="button"
                onClick={() => setScope('daily')}
                className={`shrink-0 w-9 py-1 text-center border-r border-stone-800/80 font-serif-cn cursor-pointer ${
                  scope === 'daily' ? 'text-purple-300 bg-purple-950/35' : 'text-stone-400'
                }`}
              >
                流日
              </button>
              <div className="flex-1 flex items-center overflow-x-auto no-scrollbar divide-x divide-stone-800/60">
                {Array.from({ length: 30 }, (_, i) => i + 1).map((dayNum) => {
                  const active = scope === 'daily' && targetDay === dayNum;
                  return (
                    <button
                      key={dayNum}
                      type="button"
                      onClick={() => {
                        setTargetDay(dayNum);
                        setScope('daily');
                      }}
                      className={`shrink-0 px-2 py-1 tabular-nums text-[9.5px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-purple-950/55 text-purple-200'
                          : 'text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {dayNum}日
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 文墨专业版底部紧凑功能条（本宫详批 | 飞星·三合·四化 | 原局/流年） */}
          <div className="shrink-0 pt-1.5 flex items-center justify-between gap-1.5 text-[10.5px]">
            <button
              type="button"
              onClick={() => setPalaceSheetOpen(true)}
              className="px-2.5 py-1 font-serif-cn tracking-[0.1em] text-[#E8CE96] border border-[#C8A96E]/55 bg-[#C8A96E]/12 hover:bg-[#C8A96E]/22 transition-colors cursor-pointer truncate max-w-[118px]"
            >
              {singlePalaceInfo.title.split('·')[0].replace(/宫宫/g, '宫').trim()}详批
            </button>

            <div className="inline-flex border border-stone-800 bg-[#12100E]">
              {(
                [
                  { k: 'feixing', label: '飞星' },
                  { k: 'sanhe', label: '三合' },
                  { k: 'sihua', label: '四化' },
                ] as const
              ).map((item) => (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => setChartMode(item.k)}
                  className={`px-2.5 py-1 transition-colors cursor-pointer ${
                    chartMode === item.k
                      ? 'bg-[#C8A96E]/22 text-[#F2D59B] font-medium'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {scope !== 'origin' ? (
              <button
                type="button"
                onClick={() => setScope('origin')}
                className="px-2.5 py-1 text-stone-300 border border-stone-700 hover:text-[#DFC186] transition-colors cursor-pointer shrink-0"
              >
                回原局
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAnalysisTab('yearly');
                  setViewMode('analysis');
                }}
                className="px-2.5 py-1 text-[#C8A96E] border border-stone-800 hover:border-[#C8A96E]/50 transition-colors cursor-pointer shrink-0"
              >
                流年运势
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-3.5 pb-4 px-1.5 animate-fade-up">
          {/* 深度解盘子页签：流年运势 / 命格总评 / 六维详批 */}
          <div className="flex items-center justify-between border-b border-stone-800/80 pb-2">
            <div className="flex items-center gap-4 text-xs">
              {(
                [
                  { key: 'yearly', label: '流年运势' },
                  { key: 'pattern', label: '命格与四化' },
                  { key: 'dimensions', label: '六维详批' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setAnalysisTab(tab.key)}
                  className={`pb-1 border-b transition-colors cursor-pointer ${
                    analysisTab === tab.key
                      ? 'border-[#C8A96E] text-[#E8CE96] font-medium'
                      : 'border-transparent text-stone-500 hover:text-stone-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {analysisTab === 'yearly' && (
              <div className="inline-flex items-center gap-1 text-[11px] text-stone-400">
                <button
                  type="button"
                  onClick={() => setTargetYear((y) => y - 1)}
                  className="p-0.5 hover:text-[#DFC186] cursor-pointer"
                  aria-label="上一年"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="tabular-nums text-[#E8CE96]">{targetYear}</span>
                <button
                  type="button"
                  onClick={() => setTargetYear((y) => y + 1)}
                  className="p-0.5 hover:text-[#DFC186] cursor-pointer"
                  aria-label="下一年"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 子页签 1：流年与运势建议（深度专章） */}
          {analysisTab === 'yearly' && (
            <div className="space-y-4">
              {/* 年度基调总纲 */}
              <div className="border border-[#C8A96E]/35 bg-[#151210]/90 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-serif-cn text-sm font-semibold tracking-[0.16em] text-[#F2ECE0]">
                      {yf.year} {yf.ganZhi}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 border border-[#C8A96E]/60 text-[#E5C88F] bg-[#C8A96E]/10">
                      {yf.themeTag}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500">
                    流命叠「{yf.yearlySoulPalace}」
                  </span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{yf.overview}</p>
              </div>

              {/* 流年四化精准落宫 */}
              <section className="space-y-2">
                <h4 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                  {yf.year} 流年四化落宫指南
                </h4>
                <div className="border border-stone-800/80 divide-y divide-stone-800/60 bg-[#12100E]/80">
                  {yf.yearlyMutagens.map((m) => (
                    <div key={m.mutagen} className="p-2.5 flex items-start gap-2.5">
                      <span
                        className={`shrink-0 font-serif-cn text-[10px] px-1.5 py-0.5 border mt-0.5 ${
                          m.mutagen === '忌'
                            ? 'border-purple-500/60 text-purple-300 bg-purple-950/50'
                            : m.mutagen === '禄'
                              ? 'border-emerald-600/60 text-emerald-300 bg-emerald-950/50'
                              : 'border-[#C8A96E]/55 text-[#E5C88F]'
                        }`}
                      >
                        年{m.mutagen}
                      </span>
                      <p className="text-xs text-stone-300 leading-relaxed">{m.advice}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 年度四大运势与实操建议 */}
              <section className="space-y-2.5">
                <h4 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                  年度专项运势建议
                </h4>
                {[
                  { title: '事业与突破策略', text: yf.actionPlan.career },
                  { title: '财富与现金流建议', text: yf.actionPlan.wealth },
                  { title: '感情与人际相处', text: yf.actionPlan.love },
                  { title: '年度避坑与化解提醒', text: yf.actionPlan.caution },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="border-l border-[#C8A96E]/45 pl-3 py-0.5 space-y-0.5"
                  >
                    <p className="text-[11px] font-medium tracking-[0.12em] text-[#DFC186]">
                      {item.title}
                    </p>
                    <p className="text-xs text-stone-300 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </section>

              {/* 年度宜忌行动清单 */}
              <section className="grid grid-cols-1 gap-2.5">
                <div className="border border-stone-800/80 bg-[#13110F] p-3 space-y-1.5">
                  <p className="text-[11px] tracking-[0.16em] text-emerald-300/90 font-medium">
                    今年宜行
                  </p>
                  {yf.dosAndDonts.dos.map((d, i) => (
                    <p key={i} className="text-xs text-stone-300 leading-relaxed">
                      · {d}
                    </p>
                  ))}
                </div>
                <div className="border border-stone-800/80 bg-[#13110F] p-3 space-y-1.5">
                  <p className="text-[11px] tracking-[0.16em] text-amber-300/90 font-medium">
                    今年慎防
                  </p>
                  {yf.dosAndDonts.donts.map((d, i) => (
                    <p key={i} className="text-xs text-stone-400 leading-relaxed">
                      · {d}
                    </p>
                  ))}
                </div>
              </section>

              {/* 当前十年大限与人生大限脉络 */}
              <section className="space-y-2 border-t border-stone-800/80 pt-3">
                <div className="flex items-baseline justify-between">
                  <h4 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                    当前十年大限 · {yf.decadalPalace}宫
                  </h4>
                  <span className="text-[11px] text-stone-500 tabular-nums">
                    {yf.decadalRange[0]}–{yf.decadalRange[1]} 虚岁
                  </span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{yf.decadalSummary}</p>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {yf.decadalTimeline.map((item) => (
                    <div
                      key={`${item.range[0]}-${item.palaceName}`}
                      className={`p-1.5 border text-center ${
                        item.isCurrent
                          ? 'border-[#C8A96E]/80 bg-[#C8A96E]/12'
                          : 'border-stone-800/80 bg-[#12100E]'
                      }`}
                    >
                      <p className="text-[10px] text-stone-400 tabular-nums">
                        {item.range[0]}-{item.range[1]}岁
                      </p>
                      <p
                        className={`font-serif-cn text-[11px] mt-0.5 ${
                          item.isCurrent ? 'text-[#E8CE96] font-semibold' : 'text-stone-300'
                        }`}
                      >
                        {item.palaceName}
                      </p>
                      <p className="text-[9px] text-stone-500 truncate mt-0.5">{item.stars}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* 子页签 2：命格格局 + 生年四化 */}
          {analysisTab === 'pattern' && (
            <div className="space-y-4">
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                    命格格局识别
                  </h4>
                  <span className="text-[11px] text-stone-500">
                    {astrolabe.fiveElementsClass} · {astrolabe.zodiac}
                  </span>
                </div>
                <div className="space-y-2">
                  {fullAnalysis.patterns.map((pat) => (
                    <div
                      key={pat.name}
                      className="border border-stone-800/90 bg-[#141210]/90 p-3 space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-serif-cn text-xs font-semibold tracking-[0.14em] text-[#F2ECE0]">
                          {pat.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 border border-[#C8A96E]/50 text-[#DFC186]">
                          {pat.level}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 leading-relaxed">{pat.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2">
                <h4 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                  生年四化飞星落宫
                </h4>
                <div className="border border-stone-800/80 divide-y divide-stone-800/60 bg-[#12100E]/80">
                  {fullAnalysis.mutagenHighlights.map((m) => (
                    <div
                      key={`${m.mutagen}-${m.starName}`}
                      className="p-2.5 flex items-start gap-2.5"
                    >
                      <span className="shrink-0 font-serif-cn text-[11px] px-1.5 py-0.5 border border-[#C8A96E]/55 text-[#E5C88F] mt-0.5">
                        化{m.mutagen}
                      </span>
                      <p className="text-xs text-stone-300 leading-relaxed">{m.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* 子页签 3：本命六维详批 */}
          {analysisTab === 'dimensions' && (
            <div className="space-y-3.5">
              {fullAnalysis.sections.map((sec) => (
                <div
                  key={sec.key}
                  className="border-t border-stone-800/90 pt-3 space-y-2 first:border-t-0 first:pt-0"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-serif-cn text-[13px] font-semibold tracking-[0.14em] text-[#F2ECE0]">
                      {sec.title}
                    </h4>
                    <span className="text-[10px] text-stone-500 shrink-0">
                      {sec.palaceRef}
                    </span>
                  </div>
                  <p className="text-xs text-[#DFC186]/90 leading-relaxed">{sec.summary}</p>
                  <div className="space-y-1.5 pl-2.5 border-l border-[#C8A96E]/35">
                    {sec.points.map((pt, i) => (
                      <p key={i} className="text-xs text-stone-300 leading-relaxed">
                        {pt}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 本宫详批底部抽屉（点击「本宫详批」呼出，绝不影响底层十二宫盘全屏展示） */}
      {palaceSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-[3px]"
            onClick={() => setPalaceSheetOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md max-h-[72dvh] flex flex-col bg-[#151210]/98 border-t border-x border-[#C8A96E]/45 shadow-[0_-20px_60px_rgba(0,0,0,0.8)] animate-fade-up">
            <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-stone-800/80">
              <div className="min-w-0 space-y-0.5">
                <h3 className="font-serif-cn text-base font-semibold tracking-[0.18em] text-[#E8CE96]">
                  {singlePalaceInfo.title.replace(/宫宫/g, '宫')}
                </h3>
                <p className="text-[11px] text-stone-400">{singlePalaceInfo.starsLine}</p>
              </div>
              <button
                type="button"
                onClick={() => setPalaceSheetOpen(false)}
                aria-label="关闭本宫详批"
                className="p-1 text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3.5 space-y-3">
              {singlePalaceInfo.domain && (
                <p className="text-xs text-[#DFC186]/90">
                  掌管领域：{singlePalaceInfo.domain}
                </p>
              )}
              <div className="space-y-2.5">
                {singlePalaceInfo.details.map((line, idx) => (
                  <p
                    key={idx}
                    className="text-xs text-stone-200 leading-relaxed border-l-2 border-[#C8A96E]/45 pl-3 py-0.5"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2.5 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-stone-800/80">
              <button
                type="button"
                onClick={() => {
                  setPalaceSheetOpen(false);
                  setAnalysisTab('yearly');
                  setViewMode('analysis');
                }}
                className="flex-1 py-2.5 font-serif-cn text-xs tracking-[0.2em] text-[#F4EFE4] border border-[#C8A96E]/60 bg-[#C8A96E]/16 hover:bg-[#C8A96E]/26 transition-colors cursor-pointer"
              >
                进入完整流年与深度解盘 →
              </button>
              <button
                type="button"
                onClick={() => setPalaceSheetOpen(false)}
                className="px-4 py-2.5 text-xs text-stone-300 border border-stone-700 hover:text-white transition-colors cursor-pointer"
              >
                收起
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 独立生辰排盘弹窗 Modal（悬浮遮罩，绝不挤压底层方盘布局） */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowFormModal(false)}
          />

          <form
            onSubmit={handleSaveProfile}
            className="relative z-10 w-full max-w-sm animate-fade-up border border-[#C8A96E]/45 bg-[#151210]/98 p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
              <span className="font-serif-cn text-sm tracking-[0.2em] text-[#E8CE96] inline-flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                新建生辰命盘
              </span>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                aria-label="关闭排盘弹窗"
                className="p-1 text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] text-stone-400">姓名 / 备注</span>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  maxLength={12}
                  placeholder="如：自己"
                  className="w-full bg-transparent border-b border-stone-700 focus:border-[#C8A96E] py-1 text-sm text-[#EFE9DC] focus:outline-none"
                />
              </label>

              <div className="space-y-1">
                <span className="text-[11px] text-stone-400 block">性别</span>
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  {(['男', '女'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setFormGender(g)}
                      className={`py-1 text-xs border transition-colors cursor-pointer ${
                        formGender === g
                          ? 'border-[#C8A96E]/80 text-[#E8CE96] bg-[#C8A96E]/15'
                          : 'border-stone-800 text-stone-500'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[11px] text-stone-400 block">历法</span>
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  {[
                    { k: 'solar' as const, label: '阳历' },
                    { k: 'lunar' as const, label: '农历' },
                  ].map((c) => (
                    <button
                      key={c.k}
                      type="button"
                      onClick={() => setFormCalendar(c.k)}
                      className={`py-1 text-xs border transition-colors cursor-pointer ${
                        formCalendar === c.k
                          ? 'border-[#C8A96E]/80 text-[#E8CE96] bg-[#C8A96E]/15'
                          : 'border-stone-800 text-stone-500'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="space-y-1">
                <span className="text-[11px] text-stone-400">
                  出生日期 ({formCalendar === 'solar' ? '公历' : '农历'})
                </span>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full bg-transparent border-b border-stone-700 focus:border-[#C8A96E] py-1 text-xs text-[#EFE9DC] focus:outline-none [color-scheme:dark]"
                />
              </label>
            </div>

            {/* 1小时颗粒度出生时段 + 分钟微调 */}
            <div className="grid grid-cols-3 gap-2.5 items-end">
              <label className="col-span-2 space-y-1">
                <span className="text-[11px] text-stone-400">出生时段（1小时颗粒度）</span>
                <select
                  value={formHour}
                  onChange={(e) => setFormHour(Number(e.target.value))}
                  className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
                >
                  {HOUR_SLOTS.map((slot) => (
                    <option key={slot.hour} value={slot.hour}>
                      {slot.range}（{slot.shichen}）
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-stone-400">分钟</span>
                <select
                  value={formMinute}
                  onChange={(e) => setFormMinute(Number(e.target.value))}
                  className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none tabular-nums"
                >
                  {[0, 10, 15, 20, 30, 40, 45, 50].map((m) => (
                    <option key={m} value={m}>
                      :{String(m).padStart(2, '0')} 分
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* 出生地点与经度（真太阳时换算） */}
            <div className="space-y-2 pt-0.5">
              <div className="grid grid-cols-3 gap-2.5 items-end">
                <label className="col-span-2 space-y-1">
                  <span className="text-[11px] text-stone-400 inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#C8A96E]" />
                    出生地点
                  </span>
                  <select
                    value={formCity}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setFormCity(nextName);
                      const found = BIRTH_CITIES.find((c) => c.name === nextName);
                      if (found) setFormLongitude(found.longitude);
                    }}
                    className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
                  >
                    {BIRTH_CITIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} · {c.region}（{c.longitude >= 0 ? `E${c.longitude}°` : `W${Math.abs(c.longitude)}°`}）
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[11px] text-stone-400">经度(°)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formLongitude}
                    onChange={(e) => setFormLongitude(Number(e.target.value) || 120)}
                    className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none tabular-nums"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                {formCalendar === 'solar' ? (
                  <label className="inline-flex items-center gap-1.5 text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formUseTrueSolar}
                      onChange={(e) => setFormUseTrueSolar(e.target.checked)}
                      className="accent-[#C8A96E]"
                    />
                    <span>启用天文真太阳时校正</span>
                  </label>
                ) : (
                  <label className="inline-flex items-center gap-1.5 text-stone-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formLeap}
                      onChange={(e) => setFormLeap(e.target.checked)}
                      className="accent-[#C8A96E]"
                    />
                    <span>农历闰月</span>
                  </label>
                )}

                {formCalendar === 'solar' && formUseTrueSolar && (
                  <span className="text-[10.5px] text-[#DFC186] tabular-nums">
                    真太阳 {formSolarPreview.trueSolarTime}（{formSolarPreview.offsetMinutes >= 0 ? `+${formSolarPreview.offsetMinutes}` : formSolarPreview.offsetMinutes}分）
                  </span>
                )}
              </div>

              {formCalendar === 'solar' && formUseTrueSolar && formSolarPreview.dayShifted !== 0 && (
                <p className="text-[10.5px] text-amber-300/90">
                  真太阳时跨日，排盘日期已自动校正为 {formSolarPreview.trueSolarDate}（{formSolarPreview.shichenLabel}）。
                </p>
              )}
            </div>

            {formError && <p className="text-xs text-red-400">{formError}</p>}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="flex-1 py-2.5 text-xs text-stone-400 border border-stone-800 hover:text-stone-200 transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-[2] py-2.5 font-serif-cn text-xs tracking-[0.3em] text-[#EFE9DC] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 transition-colors cursor-pointer"
              >
                立即排盘
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
