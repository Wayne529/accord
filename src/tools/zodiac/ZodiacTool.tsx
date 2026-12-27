import React, { useState, useMemo, useEffect } from 'react';
import { Sun, Moon, Compass, Plus, Trash2, MapPin, X } from 'lucide-react';
import type { ToolProps } from '../types';
import {
  ASTRO_CITIES,
  ZODIAC_ORDER,
  calculateBigThree,
  type NatalBigThree,
} from './astroEngine';
import { ZODIAC_SIGNS, synthesizeBigThree, type ZodiacElement } from './zodiacData';
import { HOUR_SLOTS } from '../ziwei/trueSolarTime';

interface ZodiacProfile {
  id: string;
  name: string;
  date: string;
  hour: number;
  minute: number;
  city: string;
  lat: number;
  lon: number;
  tzOffset: number;
}

const STORAGE_KEY = 'shunyi_zodiac_profiles_v1';

const DEFAULT_PROFILE: ZodiacProfile = {
  id: 'z-default-1',
  name: '示例星盘',
  date: '1995-06-15',
  hour: 12,
  minute: 30,
  city: '北京',
  lat: 39.9,
  lon: 116.4,
  tzOffset: 8,
};

function loadProfiles(): ZodiacProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEFAULT_PROFILE];
  } catch {
    return [DEFAULT_PROFILE];
  }
}

type ZodiacTab = 'synthesis' | 'sunMoon' | 'rising' | 'love';

const ZodiacWheel: React.FC<{ chart: NatalBigThree }> = ({ chart }) => {
  const cx = 150;
  const cy = 150;
  const rOuter = 132;
  const rMid = 104;
  const rInner = 64;

  // 将黄经转为以东方（左侧 180°）为上升点的经典古典星盘坐标
  const lonToAngleRad = (lon: number) => {
    const rel = lon - chart.rising.longitude;
    return ((180 - rel) * Math.PI) / 180;
  };

  const markers = [
    { key: 'ASC', label: '升', lon: chart.rising.longitude, r: 84, color: '#DFC186' },
    { key: 'SUN', label: '☉', lon: chart.sun.longitude, r: 84, color: '#F2A94B' },
    { key: 'MOON', label: '☽', lon: chart.moon.longitude, r: 72, color: '#9CC4E4' },
  ];

  return (
    <svg viewBox="0 0 300 300" className="w-52 h-52 mx-auto select-none" aria-label="本命三星黄道星盘">
      <defs>
        <radialGradient id="zodiacAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C8A96E" stopOpacity="0.16" />
          <stop offset="70%" stopColor="#1A1510" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0E0D0C" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={rOuter} fill="url(#zodiacAura)" stroke="#C8A96E" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={rMid} fill="none" stroke="#C8A96E" strokeOpacity="0.32" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={rInner} fill="#100E0C" stroke="#C8A96E" strokeOpacity="0.28" strokeWidth="0.9" />

      {/* 12 星座黄道分区与符号 */}
      {ZODIAC_ORDER.map((id, i) => {
        const startLon = i * 30;
        const midLon = startLon + 15;
        const a1 = lonToAngleRad(startLon);
        const aMid = lonToAngleRad(midLon);
        const x1 = cx + Math.cos(a1) * rMid;
        const y1 = cy + Math.sin(a1) * rMid;
        const x2 = cx + Math.cos(a1) * rOuter;
        const y2 = cy + Math.sin(a1) * rOuter;
        const tx = cx + Math.cos(aMid) * ((rMid + rOuter) / 2);
        const ty = cy + Math.sin(aMid) * ((rMid + rOuter) / 2);
        const isHit =
          id === chart.sun.signId || id === chart.moon.signId || id === chart.rising.signId;

        return (
          <g key={id}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C8A96E" strokeOpacity="0.24" strokeWidth="0.8" />
            <text
              x={tx}
              y={ty + 4}
              textAnchor="middle"
              fontSize={isHit ? '13' : '11'}
              fill={isHit ? '#F2D59B' : '#78716C'}
            >
              {ZODIAC_SIGNS[id].symbol}
            </text>
          </g>
        );
      })}

      {/* 东方地平线（上升点基准线） */}
      <line x1={cx - rOuter} y1={cy} x2={cx - rInner} y2={cy} stroke="#DFC186" strokeWidth="1.4" strokeOpacity="0.8" />

      {/* 太阳 / 月亮 / 上升 落点标记 */}
      {markers.map((m) => {
        const a = lonToAngleRad(m.lon);
        const mx = cx + Math.cos(a) * m.r;
        const my = cy + Math.sin(a) * m.r;
        const ox = cx + Math.cos(a) * rMid;
        const oy = cy + Math.sin(a) * rMid;
        return (
          <g key={m.key}>
            <line x1={mx} y1={my} x2={ox} y2={oy} stroke={m.color} strokeOpacity="0.55" strokeWidth="1" />
            <circle cx={mx} cy={my} r="10" fill="#14110F" stroke={m.color} strokeWidth="1.2" />
            <text x={mx} y={my + 3.8} textAnchor="middle" fontSize="10" fill={m.color} fontWeight="600">
              {m.label}
            </text>
          </g>
        );
      })}

      {/* 中心铭文 */}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="11" fill="#E8CE96" className="font-serif-cn">
        本命三星
      </text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize="8.5" fill="#78716C" letterSpacing="2">
        BIG THREE
      </text>
    </svg>
  );
};

export const ZodiacTool: React.FC<ToolProps> = ({ onRecord }) => {
  const [profiles, setProfiles] = useState<ZodiacProfile[]>(loadProfiles);
  const [activeId, setActiveId] = useState<string>(() => loadProfiles()[0].id);
  const [activeTab, setActiveTab] = useState<ZodiacTab>('synthesis');
  const [showModal, setShowModal] = useState(false);

  // 新建星盘弹窗表单
  const [formName, setFormName] = useState('');
  const [formDate, setFormDate] = useState('1996-08-18');
  const [formHour, setFormHour] = useState(14);
  const [formMinute, setFormMinute] = useState(30);
  const [formCity, setFormCity] = useState('北京');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  const activeProfile =
    profiles.find((p) => p.id === activeId) ?? profiles[0] ?? DEFAULT_PROFILE;

  const chart = useMemo(
    () =>
      calculateBigThree(
        activeProfile.date,
        activeProfile.hour,
        activeProfile.minute,
        activeProfile.lat,
        activeProfile.lon,
        activeProfile.tzOffset
      ),
    [activeProfile]
  );

  const sunInfo = ZODIAC_SIGNS[chart.sun.signId];
  const moonInfo = ZODIAC_SIGNS[chart.moon.signId];
  const risingInfo = ZODIAC_SIGNS[chart.rising.signId];
  const synthesis = useMemo(() => synthesizeBigThree(chart), [chart]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cityObj = ASTRO_CITIES.find((c) => c.name === formCity) ?? ASTRO_CITIES[0];
    const next: ZodiacProfile = {
      id: `z-${Date.now()}`,
      name: formName.trim() || `${cityObj.name}星盘`,
      date: formDate,
      hour: formHour,
      minute: formMinute,
      city: cityObj.name,
      lat: cityObj.lat,
      lon: cityObj.lon,
      tzOffset: cityObj.tzOffset,
    };

    const preview = calculateBigThree(
      next.date,
      next.hour,
      next.minute,
      next.lat,
      next.lon,
      next.tzOffset
    );
    setProfiles((prev) => [next, ...prev]);
    setActiveId(next.id);
    setShowModal(false);

    onRecord({
      toolId: 'zodiac',
      toolName: '十二星座星盘',
      resultLabel: `日${ZODIAC_SIGNS[preview.sun.signId].name.slice(0, 2)} · 月${ZODIAC_SIGNS[preview.moon.signId].name.slice(0, 2)} · 升${ZODIAC_SIGNS[preview.rising.signId].name.slice(0, 2)}`,
      resultBadge: next.name,
      tone: 'positive',
      detail: `${next.date} ${String(next.hour).padStart(2, '0')}:${String(next.minute).padStart(2, '0')} · ${next.city}`,
    });
  };

  const handleDelete = (id: string) => {
    if (profiles.length <= 1) return;
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    if (activeId === id && next[0]) setActiveId(next[0].id);
  };

  const elementsOrder: ZodiacElement[] = ['火象', '土象', '风象', '水象'];

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-4 pt-1 pb-6 gap-3.5">
      {/* 顶部星盘档案栏 + 新建排盘 */}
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
                  onClick={() => setActiveId(p.id)}
                  className="cursor-pointer truncate max-w-[84px]"
                >
                  {p.name}
                </button>
                {profiles.length > 1 && active && (
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    aria-label="删除星盘"
                    className="text-stone-500 hover:text-red-400 ml-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setFormName('');
            setFormDate(activeProfile.date);
            setFormHour(activeProfile.hour);
            setFormMinute(activeProfile.minute);
            setFormCity(activeProfile.city);
            setShowModal(true);
          }}
          className="shrink-0 inline-flex items-center gap-1 text-[11px] text-[#DFC186] hover:text-[#F5E1B8] px-2.5 py-1 border border-[#C8A96E]/55 bg-[#C8A96E]/12 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>排星盘</span>
        </button>
      </div>

      {/* 本命三星星盘图 + 太阳/月亮/上升三联卡 */}
      <div className="border border-stone-800/85 bg-gradient-to-b from-[#161310]/95 to-[#0F0D0B]/95 p-4 space-y-3.5">
        <div className="flex items-center justify-between text-[11px] text-stone-400">
          <span className="tabular-nums">
            {activeProfile.date} {String(activeProfile.hour).padStart(2, '0')}:
            {String(activeProfile.minute).padStart(2, '0')}
          </span>
          <span className="inline-flex items-center gap-1 text-[#C8A96E]/85">
            <MapPin className="w-3 h-3" />
            {activeProfile.city}
          </span>
        </div>

        <ZodiacWheel chart={chart} />

        <div className="grid grid-cols-3 gap-2">
          {[
            {
              role: '太阳星座',
              sub: '外在自我',
              icon: Sun,
              info: sunInfo,
              deg: chart.sun.degreeText,
              color: 'text-amber-300',
            },
            {
              role: '月亮星座',
              sub: '内在情绪',
              icon: Moon,
              info: moonInfo,
              deg: chart.moon.degreeText,
              color: 'text-sky-300',
            },
            {
              role: '上升星座',
              sub: '第一面具',
              icon: Compass,
              info: risingInfo,
              deg: chart.rising.degreeText,
              color: 'text-[#E8CE96]',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="border border-stone-800/90 bg-[#12100E]/90 p-2.5 text-center space-y-1"
              >
                <div className="inline-flex items-center justify-center gap-1 text-[10px] text-stone-400">
                  <Icon className={`w-3 h-3 ${item.color}`} />
                  <span>{item.role}</span>
                </div>
                <p className="font-serif-cn text-sm font-semibold tracking-[0.1em] text-[#F4EFE4]">
                  {item.info.symbol} {item.info.name}
                </p>
                <p className="text-[10px] text-stone-500 tabular-nums">
                  {item.deg} · {item.info.element}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 四大深度解析页签 */}
      <div className="flex items-center justify-between border-b border-stone-800/80 pb-2 text-xs">
        {(
          [
            { key: 'synthesis', label: '三星合参' },
            { key: 'sunMoon', label: '太阳与月亮' },
            { key: 'rising', label: '上升与命主' },
            { key: 'love', label: '感情与契合' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`pb-1 border-b transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'border-[#C8A96E] text-[#E8CE96] font-medium'
                : 'border-transparent text-stone-500 hover:text-stone-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 页签 1：三星合参 + 四元素分布 */}
      {activeTab === 'synthesis' && (
        <div className="space-y-3.5 animate-fade-up">
          <div className="border border-[#C8A96E]/35 bg-[#14110F] p-3.5 space-y-2">
            <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
              本命三星综合格局 · 主导{synthesis.dominantElement}
            </h4>
            <p className="text-xs text-stone-200 leading-relaxed">
              {synthesis.innerOuterSummary}
            </p>
            <p className="text-xs text-stone-400 leading-relaxed border-l-2 border-[#C8A96E]/50 pl-3">
              {synthesis.coreTensionOrHarmony}
            </p>
          </div>

          <div className="border border-stone-800/85 bg-[#12100E] p-3.5 space-y-2.5">
            <p className="font-serif-cn text-xs tracking-[0.14em] text-[#DFC186]">
              三星四元素能量分布
            </p>
            <div className="grid grid-cols-4 gap-2">
              {elementsOrder.map((el) => {
                const pct = Math.round((synthesis.elementCounts[el] / 5) * 100);
                return (
                  <div key={el} className="text-center space-y-1">
                    <p className="text-[11px] text-stone-300">{el}</p>
                    <div className="h-1.5 bg-stone-800 overflow-hidden">
                      <div
                        className="h-full bg-[#C8A96E]"
                        style={{ width: `${Math.max(pct, 6)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-stone-500 tabular-nums">{pct}%</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
            <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
              核心成长箴言
            </h4>
            <p className="text-xs text-stone-300 leading-relaxed">{sunInfo.growthAdvice}</p>
          </div>
        </div>
      )}

      {/* 页签 2：太阳与月亮深度剖析 */}
      {activeTab === 'sunMoon' && (
        <div className="space-y-3.5 animate-fade-up">
          <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-xs tracking-[0.16em] text-amber-300">
                ☉ 太阳{sunInfo.name} · 人生主轴与显性人格
              </h4>
              <span className="text-[10px] text-stone-500">{sunInfo.modality}</span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{sunInfo.sunTrait}</p>
            <p className="text-xs text-stone-400 leading-relaxed border-l border-amber-500/40 pl-2.5">
              天命事业：{sunInfo.sunCareer}
            </p>
          </div>

          <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-xs tracking-[0.16em] text-sky-300">
                ☽ 月亮{moonInfo.name} · 潜意识情绪与安全感
              </h4>
              <span className="text-[10px] text-stone-500">守护星 {moonInfo.ruler}</span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{moonInfo.moonTrait}</p>
            <p className="text-xs text-stone-400 leading-relaxed border-l border-sky-500/40 pl-2.5">
              内在滋养：{moonInfo.moonNeed}
            </p>
          </div>
        </div>
      )}

      {/* 页签 3：上升与命主星 */}
      {activeTab === 'rising' && (
        <div className="space-y-3.5 animate-fade-up">
          <div className="border border-stone-800/85 bg-[#13110F] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-sm tracking-[0.16em] text-[#E8CE96]">
                ASC 上升{risingInfo.name}（{chart.rising.degreeText}）
              </h4>
              <span className="text-[11px] text-stone-400">命主星：{risingInfo.ruler}</span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{risingInfo.risingTrait}</p>
            <div className="border-l-2 border-[#C8A96E]/55 pl-3 py-0.5 space-y-1">
              <p className="text-[11px] text-[#DFC186]">命主星显化与三十岁后走势</p>
              <p className="text-xs text-stone-300 leading-relaxed">{risingInfo.risingAura}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {risingInfo.keywords.map((k) => (
                <span
                  key={k}
                  className="text-[11px] px-2.5 py-0.5 border border-[#C8A96E]/40 text-[#E8CE96] bg-[#C8A96E]/10"
                >
                  ✦ {k}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 页签 4：感情与契合 */}
      {activeTab === 'love' && (
        <div className="space-y-3.5 animate-fade-up">
          <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                恋爱模式与灵魂引力
              </h4>
              <span className="text-[11px] text-[#DFC186]">
                高契合：{sunInfo.bestMatches.join(' / ')}
              </span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{sunInfo.loveStyle}</p>
          </div>

          <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
            <h4 className="font-serif-cn text-xs tracking-[0.16em] text-sky-300">
              亲密关系中的隐藏需求（月亮{moonInfo.name}）
            </h4>
            <p className="text-xs text-stone-300 leading-relaxed">{moonInfo.moonNeed}</p>
          </div>
        </div>
      )}

      {/* 新建星盘弹窗 Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/72 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <form
            onSubmit={handleCreate}
            className="relative z-10 w-full max-w-sm animate-fade-up border border-[#C8A96E]/45 bg-[#151210]/98 p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
              <span className="font-serif-cn text-sm tracking-[0.2em] text-[#E8CE96]">
                测算本命三星星盘
              </span>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="关闭弹窗"
                className="p-1 text-stone-500 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] text-stone-400">备注姓名</span>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  maxLength={12}
                  placeholder="如：自己"
                  className="w-full bg-transparent border-b border-stone-700 focus:border-[#C8A96E] py-1 text-sm text-[#EFE9DC] focus:outline-none"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-stone-400">公历出生日期</span>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full bg-transparent border-b border-stone-700 focus:border-[#C8A96E] py-1 text-xs text-[#EFE9DC] focus:outline-none [color-scheme:dark]"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2.5 items-end">
              <label className="col-span-2 space-y-1">
                <span className="text-[11px] text-stone-400">出生时段（1小时颗粒度）</span>
                <select
                  value={formHour}
                  onChange={(e) => setFormHour(Number(e.target.value))}
                  className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
                >
                  {HOUR_SLOTS.map((s) => (
                    <option key={s.hour} value={s.hour}>
                      {s.range}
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

            <label className="space-y-1 block">
              <span className="text-[11px] text-stone-400 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#C8A96E]" />
                出生地点（用于精准计算上升星座）
              </span>
              <select
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                className="w-full bg-[#1B1815] border border-stone-700 focus:border-[#C8A96E] px-2 py-1.5 text-xs text-[#EFE9DC] focus:outline-none"
              >
                {ASTRO_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} · {c.region}（{c.lat.toFixed(1)}°N, {c.lon.toFixed(1)}°E）
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 text-xs text-stone-400 border border-stone-800 hover:text-stone-200 cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-[2] py-2.5 font-serif-cn text-xs tracking-[0.28em] text-[#EFE9DC] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 cursor-pointer"
              >
                生成本命三星
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
