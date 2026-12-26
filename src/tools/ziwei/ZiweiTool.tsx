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
  X,
} from 'lucide-react';
import type { ToolProps } from '../types';
import { ZiweiChart, type HoroscopeScope } from './ZiweiChart';
import {
  SHICHEN_OPTIONS,
  analyzeAstrolabe,
  analyzeSinglePalace,
  exportAstrolabeText,
  type ZiweiProfile,
} from './ziweiAnalyzer';

const PROFILES_KEY = 'shunyi_ziwei_profiles_v1';

const DEFAULT_PROFILE: ZiweiProfile = {
  id: 'default-1',
  name: '示例命盘',
  calendarType: 'solar',
  date: '1995-06-15',
  timeIndex: 6,
  gender: '男',
  isLeapMonth: false,
};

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

export const ZiweiTool: React.FC<ToolProps> = ({ onRecord, onPill }) => {
  const [profiles, setProfiles] = useState<ZiweiProfile[]>(loadProfiles);
  const [activeId, setActiveId] = useState<string>(() => loadProfiles()[0].id);
  const [showFormModal, setShowFormModal] = useState(false);

  // 弹窗表单状态
  const [formName, setFormName] = useState('');
  const [formCalendar, setFormCalendar] = useState<'solar' | 'lunar'>('solar');
  const [formDate, setFormDate] = useState('1995-06-15');
  const [formTimeIndex, setFormTimeIndex] = useState(6);
  const [formGender, setFormGender] = useState<'男' | '女'>('男');
  const [formLeap, setFormLeap] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 视图、选宫与运限状态
  const [viewMode, setViewMode] = useState<'chart' | 'analysis'>('chart');
  const [analysisTab, setAnalysisTab] = useState<AnalysisSubTab>('yearly');
  const [scope, setScope] = useState<HoroscopeScope>('origin');
  const [targetYear, setTargetYear] = useState<number>(() => new Date().getFullYear());
  const [selectedPalaceIndex, setSelectedPalaceIndex] = useState<number | null>(null);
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
        activeProfile.date,
        activeProfile.timeIndex,
        activeProfile.gender,
        true,
        'zh-CN'
      );
    } catch {
      return astro.bySolar('1995-06-15', 6, '男', true, 'zh-CN');
    }
  }, [activeProfile]);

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
    setFormTimeIndex(6);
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

    try {
      if (formCalendar === 'lunar') {
        astro.byLunar(normalizedDate, formTimeIndex, formGender, formLeap, true, 'zh-CN');
      } else {
        astro.bySolar(normalizedDate, formTimeIndex, formGender, true, 'zh-CN');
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
      timeIndex: formTimeIndex,
      gender: formGender,
      isLeapMonth: formCalendar === 'lunar' ? formLeap : false,
    };

    setProfiles((prev) => [newProfile, ...prev]);
    setActiveId(newProfile.id);
    setSelectedPalaceIndex(null);
    setShowFormModal(false);

    onPill?.({
      mode: 'result',
      title: `已排盘 · ${newProfile.name}`,
      subtitle: `${newProfile.gender} · ${SHICHEN_OPTIONS[newProfile.timeIndex]?.label ?? ''}`,
      tone: 'gold',
      durationMs: 2200,
    });

    onRecord({
      toolId: 'ziwei',
      toolName: '紫微盘',
      resultLabel: newProfile.name,
      resultBadge: `${newProfile.gender} · ${newProfile.calendarType === 'solar' ? '阳历' : '农历'}`,
      tone: 'positive',
      detail: `${newProfile.date} ${SHICHEN_OPTIONS[newProfile.timeIndex]?.label ?? ''}`,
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
      onPill?.({
        mode: 'result',
        title: '已复制命盘',
        subtitle: '可直接粘贴至 AI 深度追问',
        tone: 'gold',
        durationMs: 2200,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const yf = fullAnalysis.yearlyForecast;

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-4 pt-1 pb-3 gap-3 overflow-y-auto">
      {/* 顶部档案栏 + 复制 + 排盘（点击排盘弹独立 Modal，不挤压下方布局） */}
      <div className="flex items-center justify-between gap-2 border-b border-stone-800/80 pb-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
          {profiles.map((p) => {
            const active = p.id === activeProfile.id;
            return (
              <div
                key={p.id}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-xs border transition-colors ${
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
                  className="cursor-pointer truncate max-w-[84px]"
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
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyText}
            title="复制专业命盘文本"
            className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-[#DFC186] px-2 py-1 border border-stone-800 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-300">已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>复制</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenNewForm}
            className="inline-flex items-center gap-1 text-[11px] text-[#DFC186] hover:text-[#F5E1B8] px-2.5 py-1 border border-[#C8A96E]/50 bg-[#C8A96E]/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>排盘</span>
          </button>
        </div>
      </div>

      {/* 视图与运限控制条 */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex border border-stone-800 bg-[#12100E]">
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs transition-colors cursor-pointer ${
              viewMode === 'chart'
                ? 'bg-[#C8A96E]/18 text-[#E8CE96]'
                : 'text-stone-500 hover:text-stone-300'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
            <span>十二宫盘</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('analysis')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs transition-colors cursor-pointer ${
              viewMode === 'analysis'
                ? 'bg-[#C8A96E]/18 text-[#E8CE96]'
                : 'text-stone-500 hover:text-stone-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>深度解盘</span>
          </button>
        </div>

        {/* 运限切换：原局 / 大限 / 流年 */}
        <div className="flex items-center gap-1.5 text-[11px]">
          {(
            [
              { k: 'origin', label: '原局' },
              { k: 'decadal', label: '大限' },
              { k: 'yearly', label: `${targetYear}` },
            ] as const
          ).map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => setScope(item.k)}
              className={`px-2 py-1 border transition-colors cursor-pointer ${
                scope === item.k
                  ? 'border-[#C8A96E]/70 text-[#E8CE96] bg-[#C8A96E]/10'
                  : 'border-stone-800/90 text-stone-500 hover:text-stone-300'
              }`}
            >
              {item.label}
            </button>
          ))}
          {scope === 'yearly' && (
            <div className="inline-flex items-center border border-stone-800">
              <button
                type="button"
                onClick={() => setTargetYear((y) => y - 1)}
                aria-label="上一年"
                className="p-1 text-stone-400 hover:text-[#DFC186] cursor-pointer"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setTargetYear((y) => y + 1)}
                aria-label="下一年"
                className="p-1 text-stone-400 hover:text-[#DFC186] cursor-pointer"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 主展示区：十二宫方盘 OR 深度解盘报告 */}
      {viewMode === 'chart' ? (
        <div className="space-y-3">
          <ZiweiChart
            astrolabe={astrolabe}
            profileName={activeProfile.name}
            selectedIndex={effectiveSelectedIndex}
            onSelectPalace={setSelectedPalaceIndex}
            scope={scope}
            targetYear={targetYear}
          />

          {/* 点宫即解区 */}
          <div className="border-t border-stone-800/90 pt-3 space-y-2 animate-fade-up">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-serif-cn text-sm font-semibold tracking-[0.18em] text-[#E8CE96] shrink-0">
                  {singlePalaceInfo.title}
                </span>
                <span className="text-[11px] text-stone-500 truncate">
                  {singlePalaceInfo.starsLine}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnalysisTab('yearly');
                  setViewMode('analysis');
                }}
                className="text-[11px] text-[#C8A96E] hover:underline shrink-0 cursor-pointer"
              >
                流年与详批 →
              </button>
            </div>

            {singlePalaceInfo.domain && (
              <p className="text-[11px] text-stone-500">
                掌管：{singlePalaceInfo.domain}
              </p>
            )}

            <div className="space-y-1.5">
              {singlePalaceInfo.details.map((line, idx) => (
                <p
                  key={idx}
                  className="text-xs text-stone-300 leading-relaxed border-l border-stone-800 pl-2.5"
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5 pb-2 animate-fade-up">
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

            <div className="grid grid-cols-2 gap-3 items-end">
              <label className="space-y-1">
                <span className="text-[11px] text-stone-400">出生时辰</span>
                <select
                  value={formTimeIndex}
                  onChange={(e) => setFormTimeIndex(Number(e.target.value))}
                  className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
                >
                  {SHICHEN_OPTIONS.map((opt) => (
                    <option key={opt.index} value={opt.index}>
                      {opt.label} ({opt.range})
                    </option>
                  ))}
                </select>
              </label>

              {formCalendar === 'lunar' ? (
                <label className="inline-flex items-center gap-2 text-xs text-stone-300 pb-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formLeap}
                    onChange={(e) => setFormLeap(e.target.checked)}
                    className="accent-[#C8A96E]"
                  />
                  <span>农历闰月</span>
                </label>
              ) : (
                <div />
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
