import React, { useState, useMemo, useEffect } from 'react';
import { Sun, Moon, Compass, Plus, Trash2, MapPin, Download, Share2, X } from 'lucide-react';
import type { ToolProps } from '../types';
import {
  ZODIAC_ORDER,
  calculateBigThree,
  type NatalBigThree,
} from './astroEngine';
import { ZODIAC_SIGNS, synthesizeBigThree, type ZodiacElement } from './zodiacData';
import { generateZodiacPoster } from './zodiacPoster';
import { ZodiacGlyph, ZodiacWheelGlyph } from './ZodiacVectorIcons';
import { HOUR_SLOTS } from '../ziwei/trueSolarTime';
import { BirthPlacePicker } from '../../components/BirthPlacePicker';
import { getDefaultBirthPlace, type BirthPlaceValue } from '../../shared/chinaRegions';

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

/**
 * 天文台高定暗金星盘（带 5° 精密刻度表圈、星夜星尘、三星相位几何连线）
 */
const ZodiacAstrolabeWheel: React.FC<{ chart: NatalBigThree; dominantElement: string }> = ({
  chart,
  dominantElement,
}) => {
  const cx = 160;
  const cy = 160;
  const rOuter = 144;
  const rTick = 135;
  const rMid = 109;
  const rInner = 62;

  const lonToRad = (lon: number) => ((180 - (lon - chart.rising.longitude)) * Math.PI) / 180;

  const markers = [
    { key: 'ASC', label: '升', lon: chart.rising.longitude, r: 85, color: '#E8CE96' },
    { key: 'SUN', label: '☉', lon: chart.sun.longitude, r: 85, color: '#F2A94B' },
    { key: 'MOON', label: '☽', lon: chart.moon.longitude, r: 72, color: '#9CC4E4' },
  ];

  const aspectPoints = markers.map((m) => {
    const a = lonToRad(m.lon);
    return `${cx + Math.cos(a) * m.r},${cy + Math.sin(a) * m.r}`;
  });

  return (
    <svg
      viewBox="0 0 320 320"
      className="w-60 h-60 mx-auto select-none drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
      aria-label="古典本命三星天文星盘"
    >
      <defs>
        <radialGradient id="astroDialGlow" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#C8A96E" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#1B1611" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0A0908" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="brassRing" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2DCAC" stopOpacity="0.78" />
          <stop offset="50%" stopColor="#9E7C44" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#E6C88B" stopOpacity="0.72" />
        </linearGradient>
      </defs>

      {/* 主表盘底色 */}
      <circle cx={cx} cy={cy} r={rOuter} fill="url(#astroDialGlow)" stroke="url(#brassRing)" strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r={rMid} fill="none" stroke="#C8A96E" strokeOpacity="0.34" strokeWidth="0.9" />
      <circle cx={cx} cy={cy} r={rInner} fill="#0D0B0A" stroke="#C8A96E" strokeOpacity="0.36" strokeWidth="0.9" />
      <circle cx={cx} cy={cy} r={rInner - 6} fill="none" stroke="#C8A96E" strokeOpacity="0.16" strokeWidth="0.6" strokeDasharray="2 4" />

      {/* 精密 5° 刻度表圈 */}
      {Array.from({ length: 72 }, (_, idx) => {
        const deg = idx * 5;
        const a = lonToRad(deg);
        const isCusp = deg % 30 === 0;
        const isTen = deg % 10 === 0;
        const rStart = isCusp ? rMid : isTen ? rTick - 2 : rTick + 3;
        return (
          <line
            key={deg}
            x1={cx + Math.cos(a) * rStart}
            y1={cy + Math.sin(a) * rStart}
            x2={cx + Math.cos(a) * rOuter}
            y2={cy + Math.sin(a) * rOuter}
            stroke="#C8A96E"
            strokeOpacity={isCusp ? 0.42 : isTen ? 0.28 : 0.14}
            strokeWidth={isCusp ? 1 : 0.65}
          />
        );
      })}

      {/* 12 星座黄道纯矢量天文符号 */}
      {ZODIAC_ORDER.map((id, i) => {
        const aMid = lonToRad(i * 30 + 15);
        const tx = cx + Math.cos(aMid) * ((rMid + rTick) / 2);
        const ty = cy + Math.sin(aMid) * ((rMid + rTick) / 2);
        const isHit =
          id === chart.sun.signId || id === chart.moon.signId || id === chart.rising.signId;
        return (
          <ZodiacWheelGlyph
            key={id}
            id={id}
            x={tx}
            y={ty}
            size={isHit ? 15.5 : 12.5}
            color={isHit ? '#F5DEAB' : '#7A7268'}
            strokeWidth={isHit ? 2.0 : 1.55}
          />
        );
      })}

      {/* 东方上升地平线与子午微标 */}
      <line x1={cx - rOuter - 4} y1={cy} x2={cx - rInner} y2={cy} stroke="#E8CE96" strokeWidth="1.2" strokeOpacity="0.72" />
      <polygon points={`${cx - rOuter - 2},${cy} ${cx - rOuter + 5},${cy - 3} ${cx - rOuter + 5},${cy + 3}`} fill="#E8CE96" fillOpacity="0.85" />

      {/* 三星相位虚线三角 */}
      <polygon
        points={aspectPoints.join(' ')}
        fill="#C8A96E"
        fillOpacity="0.05"
        stroke="#C8A96E"
        strokeOpacity="0.34"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />

      {/* 太阳 / 月亮 / 上升 辉光星珠 */}
      {markers.map((m) => {
        const a = lonToRad(m.lon);
        const mx = cx + Math.cos(a) * m.r;
        const my = cy + Math.sin(a) * m.r;
        const ox = cx + Math.cos(a) * rMid;
        const oy = cy + Math.sin(a) * rMid;
        return (
          <g key={m.key}>
            <line x1={mx} y1={my} x2={ox} y2={oy} stroke={m.color} strokeOpacity="0.48" strokeWidth="0.9" />
            <circle cx={mx} cy={my} r="11" fill="#13100E" stroke={m.color} strokeWidth="1.2" />
            <text x={mx} y={my + 3.8} textAnchor="middle" fontSize="10.5" fill={m.color} fontWeight="600">
              {m.label}
            </text>
          </g>
        );
      })}

      {/* 盘心主导元素铭刻 */}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="12.5" fill="#F2DCAC" className="font-serif-cn" letterSpacing="2">
        {dominantElement}
      </text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize="7.5" fill="#857B6E" letterSpacing="2.4">
        NATAL CHART
      </text>
    </svg>
  );
};

export const ZodiacTool: React.FC<ToolProps> = ({ onRecord }) => {
  const [profiles, setProfiles] = useState<ZodiacProfile[]>(loadProfiles);
  const [activeId, setActiveId] = useState<string>(() => loadProfiles()[0].id);
  const [activeTab, setActiveTab] = useState<ZodiacTab>('synthesis');
  const [showModal, setShowModal] = useState(false);

  const [savingPoster, setSavingPoster] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formDate, setFormDate] = useState('1996-08-18');
  const [formHour, setFormHour] = useState(14);
  const [formMinute, setFormMinute] = useState(30);
  const [formPlace, setFormPlace] = useState<BirthPlaceValue>(() => getDefaultBirthPlace());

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

  const timeText = `${String(activeProfile.hour).padStart(2, '0')}:${String(
    activeProfile.minute
  ).padStart(2, '0')}`;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const next: ZodiacProfile = {
      id: `z-${Date.now()}`,
      name: formName.trim() || `${formPlace.displayName}星盘`,
      date: formDate,
      hour: formHour,
      minute: formMinute,
      city: formPlace.displayName,
      lat: formPlace.lat,
      lon: formPlace.lon,
      tzOffset: formPlace.tzOffset,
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

  const handleSavePoster = async () => {
    if (savingPoster) return;
    setSavingPoster(true);
    try {
      const url = await generateZodiacPoster(chart, {
        name: activeProfile.name,
        date: activeProfile.date,
        time: timeText,
        city: activeProfile.city,
      });
      setPosterUrl(url);
    } finally {
      setSavingPoster(false);
    }
  };

  const handleShareOrDownload = async () => {
    if (!posterUrl) return;
    const filename = `accord-zodiac-${chart.sun.signId}-${chart.moon.signId}.png`;
    try {
      const resp = await fetch(posterUrl);
      const blob = await resp.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `本命三星星图 · ${sunInfo.name}`,
        });
        return;
      }
    } catch {
      // fallback
    }
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const elementsOrder: ZodiacElement[] = ['火象', '土象', '风象', '水象'];

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-4 pt-1 pb-6 gap-4">
      {/* 顶部星盘档案栏 + 保存星图 + 排星盘 */}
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
                  className="cursor-pointer truncate max-w-[78px]"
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

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleSavePoster}
            disabled={savingPoster}
            title="保存本命三星星图"
            className="inline-flex items-center gap-1 text-[11px] text-stone-300 hover:text-[#E8CE96] px-2 py-1 border border-stone-800 hover:border-[#C8A96E]/50 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3 text-[#C8A96E]" />
            <span>星图</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFormName('');
              setFormDate(activeProfile.date);
              setFormHour(activeProfile.hour);
              setFormMinute(activeProfile.minute);
              setFormPlace(getDefaultBirthPlace());
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1 text-[11px] text-[#DFC186] hover:text-[#F5E1B8] px-2.5 py-1 border border-[#C8A96E]/55 bg-[#C8A96E]/12 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>排盘</span>
          </button>
        </div>
      </div>

      {/* 高定天文星盘主展台（精致暗金细框 + 精密星盘 + 制表风三联参数带） */}
      <div className="relative overflow-hidden border border-[#C8A96E]/28 bg-gradient-to-b from-[#171310]/95 via-[#110E0C]/95 to-[#0C0A09] px-4 pt-3.5 pb-4 space-y-4">
        <div className="flex items-center justify-between text-[10.5px] tracking-[0.14em] text-stone-400">
          <span className="tabular-nums">
            {activeProfile.date} · {timeText}
          </span>
          <span className="inline-flex items-center gap-1 text-[#C8A96E]/85">
            <MapPin className="w-3 h-3" />
            {activeProfile.city}
          </span>
        </div>

        <ZodiacAstrolabeWheel chart={chart} dominantElement={synthesis.dominantElement} />

        {/* 瑞士高定表盘式三联规格带（细金竖线分隔，极简高级） */}
        <div className="grid grid-cols-3 divide-x divide-[#C8A96E]/18 border-t border-[#C8A96E]/18 pt-3.5">
          {[
            {
              role: '太阳',
              en: 'SUN',
              icon: Sun,
              info: sunInfo,
              deg: chart.sun.degreeText,
              color: 'text-amber-300',
            },
            {
              role: '月亮',
              en: 'MOON',
              icon: Moon,
              info: moonInfo,
              deg: chart.moon.degreeText,
              color: 'text-sky-300',
            },
            {
              role: '上升',
              en: 'RISING',
              icon: Compass,
              info: risingInfo,
              deg: chart.rising.degreeText,
              color: 'text-[#E8CE96]',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.role} className="px-1.5 text-center space-y-1">
                <div className="inline-flex items-center justify-center gap-1 text-[10px] tracking-[0.14em] text-stone-400">
                  <Icon className={`w-3 h-3 ${item.color}`} />
                  <span>{item.role}</span>
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <ZodiacGlyph
                    id={item.info.id}
                    className={`w-[17px] h-[17px] ${item.color}`}
                    strokeWidth={1.7}
                  />
                  <span className="font-serif-cn text-[15px] font-semibold tracking-[0.1em] text-[#F7F1E5]">
                    {item.info.name}
                  </span>
                </div>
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

      {/* 页签 1：三星合参 + 四元素精致刻度 */}
      {activeTab === 'synthesis' && (
        <div className="space-y-4 animate-fade-up">
          <div className="space-y-2.5 px-1">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-xs tracking-[0.2em] text-[#E8CE96]">
                ✦ 本命三星综合格局
              </h4>
              <span className="text-[10.5px] px-2 py-0.5 border border-[#C8A96E]/40 text-[#DFC186] bg-[#C8A96E]/8">
                主导 · {synthesis.dominantElement}
              </span>
            </div>
            <p className="text-[13px] text-[#EFE9DC] leading-relaxed">
              {synthesis.innerOuterSummary}
            </p>
            <p className="text-xs text-stone-400 leading-relaxed border-l border-[#C8A96E]/45 pl-3">
              {synthesis.coreTensionOrHarmony}
            </p>
          </div>

          <div className="border-y border-stone-800/80 py-3.5 px-1 space-y-2.5">
            <p className="text-[11px] tracking-[0.18em] text-stone-400">四元素能量配比</p>
            <div className="grid grid-cols-4 gap-3">
              {elementsOrder.map((el) => {
                const pct = Math.round((synthesis.elementCounts[el] / 5) * 100);
                return (
                  <div key={el} className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-[11px]">
                      <span className="text-stone-300 font-serif-cn">{el}</span>
                      <span className="text-[10px] text-[#DFC186] tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-[2px] bg-stone-800 overflow-hidden">
                      <div
                        className="h-full bg-[#C8A96E] transition-all duration-500"
                        style={{ width: `${Math.max(pct, 6)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-1 space-y-1">
            <p className="text-[11px] tracking-[0.16em] text-[#C8A96E]">本命成长箴言</p>
            <p className="text-xs text-stone-300 leading-relaxed">{sunInfo.growthAdvice}</p>
          </div>
        </div>
      )}

      {/* 页签 2：太阳与月亮深度剖析 */}
      {activeTab === 'sunMoon' && (
        <div className="space-y-4 animate-fade-up px-1">
          <div className="space-y-2 pb-3.5 border-b border-stone-800/80">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-xs tracking-[0.16em] text-amber-300">
                ☉ 太阳{sunInfo.name} · 显性人格与人生主轴
              </h4>
              <span className="text-[10px] text-stone-500">{sunInfo.modality}</span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{sunInfo.sunTrait}</p>
            <p className="text-xs text-stone-400 leading-relaxed border-l border-amber-500/40 pl-3">
              天命事业：{sunInfo.sunCareer}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-serif-cn text-xs tracking-[0.16em] text-sky-300">
                ☽ 月亮{moonInfo.name} · 潜意识情绪与安全感
              </h4>
              <span className="text-[10px] text-stone-500">守护星 · {moonInfo.ruler}</span>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{moonInfo.moonTrait}</p>
            <p className="text-xs text-stone-400 leading-relaxed border-l border-sky-500/40 pl-3">
              内在滋养：{moonInfo.moonNeed}
            </p>
          </div>
        </div>
      )}

      {/* 页签 3：上升与命主星 */}
      {activeTab === 'rising' && (
        <div className="space-y-3.5 animate-fade-up px-1">
          <div className="flex items-center justify-between">
            <h4 className="font-serif-cn text-sm tracking-[0.16em] text-[#E8CE96]">
              ASC 上升{risingInfo.name}（{chart.rising.degreeText}）
            </h4>
            <span className="text-[11px] text-stone-400">命主星：{risingInfo.ruler}</span>
          </div>
          <p className="text-xs text-stone-200 leading-relaxed">{risingInfo.risingTrait}</p>
          <div className="border-l border-[#C8A96E]/55 pl-3 py-0.5 space-y-1">
            <p className="text-[11px] tracking-[0.14em] text-[#DFC186]">
              命主星显化与三十岁后走势
            </p>
            <p className="text-xs text-stone-300 leading-relaxed">{risingInfo.risingAura}</p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {risingInfo.keywords.map((k) => (
              <span
                key={k}
                className="text-[11px] px-2.5 py-0.5 border border-[#C8A96E]/35 text-[#E8CE96] bg-[#C8A96E]/8"
              >
                ✦ {k}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 页签 4：感情与契合 */}
      {activeTab === 'love' && (
        <div className="space-y-4 animate-fade-up px-1">
          <div className="space-y-2 pb-3.5 border-b border-stone-800/80">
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

          <div className="space-y-1.5">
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

            <BirthPlacePicker
              value={formPlace}
              onChange={setFormPlace}
              label="出生地点（省 / 市 / 区，用于上升星座）"
            />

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

      {/* 本命三星星图高清预览与保存弹窗 */}
      {posterUrl && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/82 backdrop-blur-md">
          <div className="w-full max-w-xs flex flex-col items-center gap-3 animate-fade-up">
            <div className="w-full flex items-center justify-between text-xs text-stone-300 px-1">
              <span className="font-serif-cn tracking-[0.14em] text-[#E8CE96]">
                长按图片即可保存到相册
              </span>
              <button
                type="button"
                onClick={() => setPosterUrl(null)}
                aria-label="关闭星图预览"
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full max-h-[68dvh] overflow-hidden border border-[#C8A96E]/40 shadow-2xl bg-[#090807] flex items-center justify-center">
              <img
                src={posterUrl}
                alt="本命三星天文星图"
                className="w-full h-auto max-h-[68dvh] object-contain select-auto"
                style={{ WebkitTouchCallout: 'default' }}
              />
            </div>

            <button
              type="button"
              onClick={handleShareOrDownload}
              className="w-full py-2.5 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.22em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>保存 / 分享高清星图</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
