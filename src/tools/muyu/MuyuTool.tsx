import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Edit3, Check, X, Palette } from 'lucide-react';
import type { ToolProps } from '../types';
import { haptics } from '../../shared/haptics';
import { playMuyuSound, type MuyuTimbre } from '../../shared/audio';
import { useShake } from '../../shared/useShake';

const STORAGE_KEY = 'shunyi_muyu_v1';

type MuyuShapeId = 'classic' | 'cat' | 'frog' | 'lotus' | 'ingot' | 'cyber';

const MUYU_SHAPES: { id: MuyuShapeId; name: string; tag: string }[] = [
  { id: 'classic', name: '古刹木鱼', tag: '经典法器' },
  { id: 'cat', name: '招财禅猫', tag: '软萌积福' },
  { id: 'frog', name: '静心禅蛙', tag: '佛系摸鱼' },
  { id: 'lotus', name: '清莲禅珠', tag: '莲台静修' },
  { id: 'ingot', name: '聚财元宝', tag: '财运亨通' },
  { id: 'cyber', name: '几何鱼灵', tag: '先锋禅意' },
];

type MuyuSkinId = 'sandalwood' | 'jade' | 'gilded' | 'obsidian' | 'porcelain';

interface MuyuSkin {
  id: MuyuSkinId;
  name: string;
  tag: string;
  swatch: string;
  woodStops: [string, string, string, string];
  strokeColor: string;
  highlightColor: string;
  carvingColor: string;
  slitColor: string;
  tailFill: string;
  cushionStops: [string, string, string];
  cushionTop: string;
  malletStickStops: [string, string, string];
  malletHeadStops: [string, string, string];
  haloRgba: [string, string];
  rippleClass: string;
  floatTextColor: string;
  pattern: 'scales' | 'lotus' | 'clouds' | 'zen' | 'vine';
}

const MUYU_SKINS: MuyuSkin[] = [
  {
    id: 'sandalwood',
    name: '沉香老檀',
    tag: '古刹经典',
    swatch: 'linear-gradient(135deg, #8F4F2B, #32170C)',
    woodStops: ['#8F4F2B', '#5C2D18', '#32170C', '#1E0D07'],
    strokeColor: '#C8A96E',
    highlightColor: 'rgba(243,216,162,0.42)',
    carvingColor: '#DFC186',
    slitColor: '#0E0704',
    tailFill: '#3F1E10',
    cushionStops: ['#3B1A16', '#692820', '#3B1A16'],
    cushionTop: '#53201A',
    malletStickStops: ['#6E4427', '#9B663C', '#4A2B16'],
    malletHeadStops: ['#F0D8A8', '#C8A96E', '#7C5E32'],
    haloRgba: ['rgba(200,169,110,0.18)', 'rgba(160,92,46,0.06)'],
    rippleClass: 'border-[#DFC186]/45',
    floatTextColor: '#F1D89F',
    pattern: 'scales',
  },
  {
    id: 'jade',
    name: '翡翠古玉',
    tag: '温润冰种',
    swatch: 'linear-gradient(135deg, #6CC4A1, #194A3B)',
    woodStops: ['#79CFA9', '#3A8D6E', '#1D5442', '#0E2E24'],
    strokeColor: '#B8F0D8',
    highlightColor: 'rgba(220,255,240,0.48)',
    carvingColor: '#CCF7E4',
    slitColor: '#071B15',
    tailFill: '#246650',
    cushionStops: ['#162421', '#233C36', '#162421'],
    cushionTop: '#1B312C',
    malletStickStops: ['#2B5849', '#4D8E76', '#18372D'],
    malletHeadStops: ['#E5FFF3', '#9AE2C4', '#4B9679'],
    haloRgba: ['rgba(110,210,170,0.2)', 'rgba(38,118,90,0.07)'],
    rippleClass: 'border-[#9AE2C4]/45',
    floatTextColor: '#B8F2D9',
    pattern: 'lotus',
  },
  {
    id: 'gilded',
    name: '朱砂鎏金',
    tag: '宫廷大漆',
    swatch: 'linear-gradient(135deg, #C83E2B, #5E140E)',
    woodStops: ['#C73D2B', '#8E2318', '#52110C', '#2B0705'],
    strokeColor: '#F2D28B',
    highlightColor: 'rgba(255,222,150,0.46)',
    carvingColor: '#F6DC9E',
    slitColor: '#170403',
    tailFill: '#6B1810',
    cushionStops: ['#1F1B18', '#382F26', '#1F1B18'],
    cushionTop: '#2B241E',
    malletStickStops: ['#8C2519', '#B83928', '#54120C'],
    malletHeadStops: ['#FFF0C2', '#E8BD68', '#997027'],
    haloRgba: ['rgba(232,189,104,0.22)', 'rgba(190,56,38,0.08)'],
    rippleClass: 'border-[#F2D28B]/50',
    floatTextColor: '#FFE09E',
    pattern: 'clouds',
  },
  {
    id: 'obsidian',
    name: '黑曜禅石',
    tag: '极简暗夜',
    swatch: 'linear-gradient(135deg, #4A4D57, #141519)',
    woodStops: ['#474B54', '#282B31', '#16181C', '#0B0C0E'],
    strokeColor: '#D6D9E2',
    highlightColor: 'rgba(235,240,255,0.28)',
    carvingColor: '#C5CAD6',
    slitColor: '#050507',
    tailFill: '#1D1F24',
    cushionStops: ['#18191D', '#2A2C33', '#18191D'],
    cushionTop: '#212329',
    malletStickStops: ['#353840', '#585C68', '#1C1E22'],
    malletHeadStops: ['#F0F2F7', '#B6BCC9', '#616673'],
    haloRgba: ['rgba(210,220,240,0.14)', 'rgba(110,120,145,0.05)'],
    rippleClass: 'border-stone-300/40',
    floatTextColor: '#E8ECF5',
    pattern: 'zen',
  },
  {
    id: 'porcelain',
    name: '青花瓷韵',
    tag: '景德釉彩',
    swatch: 'linear-gradient(135deg, #E8EEF5, #2E548C)',
    woodStops: ['#F3F6FA', '#D3DFEC', '#99B2CE', '#557396'],
    strokeColor: '#2E548C',
    highlightColor: 'rgba(255,255,255,0.78)',
    carvingColor: '#254C87',
    slitColor: '#13243B',
    tailFill: '#B6C9DF',
    cushionStops: ['#15243A', '#223B5E', '#15243A'],
    cushionTop: '#1B304D',
    malletStickStops: ['#284878', '#4470AD', '#1A3052'],
    malletHeadStops: ['#FFFFFF', '#D8E5F5', '#7B9BC2'],
    haloRgba: ['rgba(130,175,235,0.2)', 'rgba(46,84,140,0.08)'],
    rippleClass: 'border-[#8CB8F2]/45',
    floatTextColor: '#C9E0FF',
    pattern: 'vine',
  },
];

const PRESET_MANTRAS = [
  '功德 +1',
  '烦恼 -1',
  '顺意 +1',
  '财运 +1',
  '心安 +1',
  '好运 +1',
  'Bug -1',
];

const TIMBRE_OPTIONS: { id: MuyuTimbre; label: string }[] = [
  { id: 'sandalwood', label: '沉香老檀' },
  { id: 'camphor', label: '清脆樟木' },
  { id: 'bell', label: '古刹铜磬' },
];

const AUTO_SPEEDS: { ms: number; label: string }[] = [
  { ms: 1200, label: '慢诵' },
  { ms: 700, label: '中速' },
  { ms: 360, label: '速诵' },
];

interface MuyuState {
  total: number;
  today: number;
  todayKey: string;
  mantra: string;
  timbre: MuyuTimbre;
  skin: MuyuSkinId;
  shape: MuyuShapeId;
}

interface FloatingWord {
  id: number;
  text: string;
  offsetX: number;
}

interface RippleWave {
  id: number;
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadMuyuState(): MuyuState {
  const todayKey = getTodayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MuyuState>;
      const isSameDay = parsed.todayKey === todayKey;
      return {
        total: typeof parsed.total === 'number' ? parsed.total : 0,
        today: isSameDay && typeof parsed.today === 'number' ? parsed.today : 0,
        todayKey,
        mantra: typeof parsed.mantra === 'string' && parsed.mantra.trim() ? parsed.mantra : '功德 +1',
        timbre:
          parsed.timbre === 'camphor' || parsed.timbre === 'bell'
            ? parsed.timbre
            : 'sandalwood',
        skin: MUYU_SKINS.some((s) => s.id === parsed.skin)
          ? (parsed.skin as MuyuSkinId)
          : 'sandalwood',
        shape: MUYU_SHAPES.some((sh) => sh.id === parsed.shape)
          ? (parsed.shape as MuyuShapeId)
          : 'classic',
      };
    }
  } catch {
    // ignore
  }
  return {
    total: 0,
    today: 0,
    todayKey,
    mantra: '功德 +1',
    timbre: 'sandalwood',
    skin: 'sandalwood',
    shape: 'classic',
  };
}

export const MuyuTool: React.FC<ToolProps> = ({
  soundEnabled,
  shakeEnabled,
  onRecord,
}) => {
  const [state, setState] = useState<MuyuState>(() => loadMuyuState());
  const [sessionCount, setSessionCount] = useState(0);
  const [striking, setStriking] = useState(false);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoSpeedIdx, setAutoSpeedIdx] = useState(1);
  const [floatingWords, setFloatingWords] = useState<FloatingWord[]>([]);
  const [ripples, setRipples] = useState<RippleWave[]>([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState('');
  const [skinPickerOpen, setSkinPickerOpen] = useState(false);
  const [savedTip, setSavedTip] = useState(false);

  const activeSkin = MUYU_SKINS.find((s) => s.id === state.skin) ?? MUYU_SKINS[0];
  const activeShape = MUYU_SHAPES.find((sh) => sh.id === state.shape) ?? MUYU_SHAPES[0];

  const strikeTimerRef = useRef<number | null>(null);
  const idCounterRef = useRef(1);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const performKnock = useCallback(() => {
    haptics.light();
    playMuyuSound(soundEnabled, state.timbre);

    setStriking(true);
    if (strikeTimerRef.current) {
      window.clearTimeout(strikeTimerRef.current);
    }
    strikeTimerRef.current = window.setTimeout(() => {
      setStriking(false);
    }, 115);

    const todayKey = getTodayKey();
    setState((prev) => ({
      ...prev,
      todayKey,
      today: prev.todayKey === todayKey ? prev.today + 1 : 1,
      total: prev.total + 1,
    }));
    setSessionCount((c) => c + 1);

    const fid = idCounterRef.current++;
    const offsetX = Math.round((Math.random() - 0.5) * 44);
    setFloatingWords((prev) => [
      ...prev.slice(-9),
      { id: fid, text: state.mantra, offsetX },
    ]);
    setRipples((prev) => [...prev.slice(-3), { id: fid }]);

    window.setTimeout(() => {
      setFloatingWords((prev) => prev.filter((item) => item.id !== fid));
      setRipples((prev) => prev.filter((item) => item.id !== fid));
    }, 980);
  }, [soundEnabled, state.timbre, state.mantra]);

  // 自动禅诵模式
  useEffect(() => {
    if (!autoRunning) return;
    const ms = AUTO_SPEEDS[autoSpeedIdx]?.ms ?? 700;
    const timer = window.setInterval(() => {
      performKnock();
    }, ms);
    return () => window.clearInterval(timer);
  }, [autoRunning, autoSpeedIdx, performKnock]);

  // 支持空格键敲击
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (customOpen) return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        performKnock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [customOpen, performKnock]);

  // 支持摇一摇敲击
  useShake(performKnock, shakeEnabled);

  const handleSaveRecord = () => {
    if (sessionCount <= 0) return;
    onRecord({
      toolId: 'muyu',
      toolName: '电子木鱼',
      resultLabel: `${state.mantra} × ${sessionCount}`,
      tone: 'positive',
      detail: `本次静心敲击 ${sessionCount} 下，今日累计 ${state.today}，总功德 ${state.total}。`,
    });
    setSavedTip(true);
    window.setTimeout(() => setSavedTip(false), 1600);
  };

  const handleResetToday = () => {
    setAutoRunning(false);
    setSessionCount(0);
    setState((prev) => ({
      ...prev,
      today: 0,
      todayKey: getTodayKey(),
    }));
  };

  const handleSaveCustomMantra = () => {
    const trimmed = customDraft.trim().slice(0, 12);
    if (trimmed) {
      setState((prev) => ({ ...prev, mantra: trimmed }));
    }
    setCustomOpen(false);
  };

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col w-full max-w-md mx-auto px-4 pt-1 pb-2">
      {/* 顶部标题与音色切换 */}
      <div className="shrink-0 flex items-center justify-between border-b border-stone-800/80 pb-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#DFC186]" />
          <span className="font-serif-cn text-sm tracking-[0.2em] text-[#F2ECE0]">
            静心木鱼
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSkinPickerOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] border border-[#C8A96E]/55 bg-[#C8A96E]/10 text-[#E8CE96] hover:bg-[#C8A96E]/20 transition-colors cursor-pointer mr-0.5"
          >
            <Palette className="w-3 h-3" />
            <span>{activeShape.name}</span>
          </button>
          {TIMBRE_OPTIONS.map((t) => {
            const active = state.timbre === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setState((prev) => ({ ...prev, timbre: t.id }));
                  playMuyuSound(soundEnabled, t.id);
                }}
                className={`px-1.5 py-0.5 text-[10px] border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C8A96E]/75 bg-[#C8A96E]/15 text-[#E8CE96]'
                    : 'border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                {t.label.slice(2)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 今日功德 / 累计功德 统计条 */}
      <div className="shrink-0 mt-2.5 grid grid-cols-3 gap-2">
        <div className="border border-stone-800/80 bg-[#12100E]/90 px-2.5 py-2 text-center">
          <p className="text-[10px] tracking-[0.16em] text-stone-500">本次静修</p>
          <p className="font-serif-cn text-lg font-semibold text-[#F4EFE4] tabular-nums mt-0.5">
            {sessionCount}
          </p>
        </div>
        <div className="border border-[#C8A96E]/35 bg-[#161310]/95 px-2.5 py-2 text-center">
          <p className="text-[10px] tracking-[0.16em] text-[#C8A96E]">今日功德</p>
          <p className="font-serif-cn text-lg font-semibold text-[#E8CE96] tabular-nums mt-0.5">
            {state.today}
          </p>
        </div>
        <div className="border border-stone-800/80 bg-[#12100E]/90 px-2.5 py-2 text-center">
          <p className="text-[10px] tracking-[0.16em] text-stone-500">累计功德</p>
          <p className="font-serif-cn text-lg font-semibold text-stone-200 tabular-nums mt-0.5">
            {state.total}
          </p>
        </div>
      </div>

      {/* 中央禅意木鱼主舞台（占满剩余垂直空间，轻触即敲） */}
      <div className="flex-1 min-h-0 relative flex flex-col items-center justify-center select-none my-2">
        {/* 极淡香炉檀光光晕（随皮肤色调变化） */}
        <div
          className="pointer-events-none absolute w-64 h-64 rounded-full transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle, ${activeSkin.haloRgba[0]} 0%, ${activeSkin.haloRgba[1]} 45%, transparent 72%)`,
            opacity: striking ? 1 : 0.65,
          }}
        />

        {/* 禅意同心涟漪 */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {ripples.map((r) => (
            <span
              key={r.id}
              className={`absolute w-44 h-44 rounded-full border animate-muyu-ripple ${activeSkin.rippleClass}`}
            />
          ))}
        </div>

        {/* 功德飘字层 */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-24 flex justify-center z-20">
          {floatingWords.map((fw) => (
            <span
              key={fw.id}
              style={{
                marginLeft: `${fw.offsetX}px`,
                color: activeSkin.floatTextColor,
              }}
              className="absolute font-serif-cn text-base font-semibold tracking-[0.18em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] whitespace-nowrap animate-muyu-float"
            >
              {fw.text}
            </span>
          ))}
        </div>

        {/* 可点击木鱼 + 木鱼槌 */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            performKnock();
          }}
          aria-label="敲击木鱼"
          className="relative z-10 w-64 h-56 flex items-center justify-center cursor-pointer focus:outline-none active:outline-none touch-manipulation"
        >
          {/* 木鱼槌（随敲击自然下挥敲在鱼背） */}
          <svg
            viewBox="0 0 180 90"
            className="pointer-events-none absolute -top-2 right-1 w-40 h-20 transition-transform duration-100 ease-out origin-[88%_28%]"
            style={{
              transform: striking
                ? 'rotate(-24deg) translate(-8px, 14px)'
                : 'rotate(8deg) translate(2px, -4px)',
            }}
          >
            <defs>
              <linearGradient id="malletStick" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={activeSkin.malletStickStops[0]} />
                <stop offset="50%" stopColor={activeSkin.malletStickStops[1]} />
                <stop offset="100%" stopColor={activeSkin.malletStickStops[2]} />
              </linearGradient>
              <radialGradient id="malletHead" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor={activeSkin.malletHeadStops[0]} />
                <stop offset="55%" stopColor={activeSkin.malletHeadStops[1]} />
                <stop offset="100%" stopColor={activeSkin.malletHeadStops[2]} />
              </radialGradient>
            </defs>
            {/* 槌柄 */}
            <path
              d="M36 52 L168 18"
              stroke="url(#malletStick)"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M36 51 L168 17"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* 绒包槌头 */}
            <ellipse
              cx="32"
              cy="53"
              rx="15"
              ry="12.5"
              transform="rotate(-14 32 53)"
              fill="url(#malletHead)"
              stroke={activeSkin.malletStickStops[2]}
              strokeWidth="1.2"
            />
          </svg>

          {/* 可换肤雕刻木鱼 + 织锦坐垫 */}
          <svg
            viewBox="0 0 260 215"
            className="w-60 h-48 transition-transform duration-100 ease-out drop-shadow-[0_18px_32px_rgba(0,0,0,0.75)]"
            style={{
              transform: striking ? 'scale(0.955, 0.93) translateY(3px)' : 'scale(1)',
            }}
          >
            <defs>
              <radialGradient id="muyuWood" cx="42%" cy="32%" r="68%">
                <stop offset="0%" stopColor={activeSkin.woodStops[0]} />
                <stop offset="42%" stopColor={activeSkin.woodStops[1]} />
                <stop offset="82%" stopColor={activeSkin.woodStops[2]} />
                <stop offset="100%" stopColor={activeSkin.woodStops[3]} />
              </radialGradient>
              <linearGradient id="muyuHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={activeSkin.highlightColor} />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <linearGradient id="cushionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={activeSkin.cushionStops[0]} />
                <stop offset="50%" stopColor={activeSkin.cushionStops[1]} />
                <stop offset="100%" stopColor={activeSkin.cushionStops[2]} />
              </linearGradient>
            </defs>

            {/* 织锦软垫底座 */}
            <ellipse
              cx="130"
              cy="182"
              rx="92"
              ry="19"
              fill="#0A0807"
              opacity="0.72"
            />
            <path
              d="M46 168 C46 154, 214 154, 214 168 L220 177 C220 192, 40 192, 40 177 Z"
              fill="url(#cushionGrad)"
              stroke={activeSkin.strokeColor}
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <ellipse
              cx="130"
              cy="168"
              rx="84"
              ry="13"
              fill={activeSkin.cushionTop}
              stroke={activeSkin.strokeColor}
              strokeOpacity="0.35"
              strokeWidth="1"
            />

            {/* 根据所选形象绘制主体（全自动适配当前 5 套材质皮肤） */}
            {state.shape === 'classic' && (
              <>
                <path
                  d="M44 128 C34 86, 68 42, 128 40 C186 38, 224 72, 222 114 C220 148, 186 172, 128 172 C76 172, 50 154, 44 128 Z"
                  fill="url(#muyuWood)"
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.48"
                  strokeWidth="1.4"
                />
                <path
                  d="M68 74 C90 50, 148 45, 182 64 C156 58, 102 62, 68 74 Z"
                  fill="url(#muyuHighlight)"
                />
                <g stroke={activeSkin.carvingColor} strokeOpacity="0.45" fill="none" strokeWidth="1.35">
                  {activeSkin.pattern === 'scales' && (
                    <>
                      <path d="M138 78 Q154 70 166 84" />
                      <path d="M150 92 Q166 84 178 98" />
                      <path d="M132 95 Q148 88 158 102" />
                      <path d="M168 76 Q182 70 192 84" />
                      <circle cx="90" cy="86" r="7.5" strokeOpacity="0.6" />
                      <circle cx="90" cy="86" r="2.8" fill={activeSkin.carvingColor} fillOpacity="0.6" />
                    </>
                  )}
                  {activeSkin.pattern === 'lotus' && (
                    <>
                      <path d="M148 102 C142 84, 152 70, 162 66 C172 70, 182 84, 176 102" />
                      <path d="M136 100 C130 88, 138 76, 148 76" />
                      <path d="M188 100 C194 88, 186 76, 176 76" />
                      <circle cx="90" cy="86" r="6.5" strokeOpacity="0.65" />
                      <circle cx="90" cy="86" r="2.2" fill={activeSkin.carvingColor} fillOpacity="0.7" />
                    </>
                  )}
                  {activeSkin.pattern === 'clouds' && (
                    <>
                      <path d="M126 88 C132 76, 148 76, 152 86 C160 74, 178 76, 180 88 C188 84, 196 90, 192 98" />
                      <path d="M142 102 C152 94, 168 94, 176 102" />
                      <circle cx="90" cy="86" r="8" strokeOpacity="0.7" />
                      <circle cx="90" cy="86" r="3.2" fill={activeSkin.carvingColor} fillOpacity="0.7" />
                    </>
                  )}
                  {activeSkin.pattern === 'zen' && (
                    <>
                      <circle cx="160" cy="88" r="18" strokeDasharray="3 4" strokeOpacity="0.45" />
                      <circle cx="160" cy="88" r="9" strokeOpacity="0.55" />
                      <line x1="126" y1="88" x2="194" y2="88" strokeOpacity="0.3" />
                      <circle cx="90" cy="86" r="6" strokeOpacity="0.6" />
                      <circle cx="90" cy="86" r="2" fill={activeSkin.carvingColor} fillOpacity="0.7" />
                    </>
                  )}
                  {activeSkin.pattern === 'vine' && (
                    <>
                      <path d="M124 94 C136 74, 154 74, 162 88 C170 100, 188 98, 196 82" strokeWidth="1.6" strokeOpacity="0.65" />
                      <path d="M142 78 C146 68, 158 68, 158 76" strokeOpacity="0.6" />
                      <path d="M174 96 C178 104, 190 104, 192 94" strokeOpacity="0.6" />
                      <circle cx="90" cy="86" r="7.5" strokeOpacity="0.75" />
                      <circle cx="90" cy="86" r="3" fill={activeSkin.carvingColor} fillOpacity="0.8" />
                    </>
                  )}
                </g>
                <path
                  d="M44 124 C74 114, 126 113, 174 120 C179 121, 182 126, 178 131 C174 136, 166 136, 160 132 C122 125, 76 127, 46 134 Z"
                  fill={activeSkin.slitColor}
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                <circle
                  cx="173"
                  cy="126"
                  r="9.5"
                  fill={activeSkin.slitColor}
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.48"
                  strokeWidth="1.2"
                />
                <path
                  d="M214 96 C228 84, 240 94, 232 108 C242 118, 232 134, 214 126"
                  fill={activeSkin.tailFill}
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.48"
                  strokeWidth="1.2"
                />
              </>
            )}

            {state.shape === 'cat' && (
              <>
                {/* 招财禅猫：尖耳、圆滚禅坐身躯、微闭笑眼、颈间金铃 */}
                <path
                  d="M72 78 L66 36 L104 56 C120 51, 140 51, 156 56 L194 36 L188 78 C206 94, 212 118, 206 142 C198 164, 172 172, 130 172 C88 172, 62 164, 54 142 C48 118, 54 94, 72 78 Z"
                  fill="url(#muyuWood)"
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.52"
                  strokeWidth="1.5"
                />
                {/* 内耳 */}
                <path d="M75 68 L72 47 L93 58 Z" fill={activeSkin.slitColor} fillOpacity="0.55" />
                <path d="M185 68 L188 47 L167 58 Z" fill={activeSkin.slitColor} fillOpacity="0.55" />
                {/* 额头高光与三道禅纹 */}
                <path d="M96 64 C112 56, 148 56, 164 64 C146 61, 114 61, 96 64 Z" fill="url(#muyuHighlight)" />
                <g stroke={activeSkin.carvingColor} strokeOpacity="0.65" fill="none" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M130 62 L130 72" />
                  <path d="M121 65 L123 73" />
                  <path d="M139 65 L137 73" />
                  {/* 闭目禅笑眼 */}
                  <path d="M88 102 Q100 92 112 102" strokeWidth="2.2" />
                  <path d="M148 102 Q160 92 172 102" strokeWidth="2.2" />
                  {/* 嘴与胡须 */}
                  <path d="M122 116 Q126 121 130 116 Q134 121 138 116" strokeWidth="1.8" />
                  <path d="M62 110 L82 112 M60 120 L82 119" strokeOpacity="0.45" strokeWidth="1.2" />
                  <path d="M198 110 L178 112 M200 120 L178 119" strokeOpacity="0.45" strokeWidth="1.2" />
                </g>
                {/* 颈带与金铃铛 */}
                <path d="M82 138 Q130 152 178 138" stroke={activeSkin.strokeColor} strokeWidth="3.5" fill="none" strokeOpacity="0.7" />
                <circle cx="130" cy="147" r="9.5" fill={activeSkin.carvingColor} fillOpacity="0.88" stroke={activeSkin.slitColor} strokeWidth="1.2" />
                <line x1="124" y1="149" x2="136" y2="149" stroke={activeSkin.slitColor} strokeWidth="1.5" />
                <circle cx="130" cy="149" r="1.8" fill={activeSkin.slitColor} />
                {/* 翘尾 */}
                <path d="M204 148 C224 142, 232 124, 222 114" fill="none" stroke={activeSkin.strokeColor} strokeWidth="6" strokeLinecap="round" strokeOpacity="0.7" />
              </>
            )}

            {state.shape === 'frog' && (
              <>
                {/* 静心禅蛙：顶部圆眼包、敦厚圆腹、额间莲印 */}
                <circle cx="92" cy="64" r="24" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.52" strokeWidth="1.5" />
                <circle cx="168" cy="64" r="24" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.52" strokeWidth="1.5" />
                <path
                  d="M52 122 C50 86, 82 64, 130 64 C178 64, 210 86, 208 122 C206 156, 176 172, 130 172 C84 172, 54 156, 52 122 Z"
                  fill="url(#muyuWood)"
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.52"
                  strokeWidth="1.5"
                />
                {/* 闭目入定双眼 */}
                <path d="M80 65 Q92 56 104 65" fill="none" stroke={activeSkin.carvingColor} strokeWidth="2.4" strokeLinecap="round" />
                <path d="M156 65 Q168 56 180 65" fill="none" stroke={activeSkin.carvingColor} strokeWidth="2.4" strokeLinecap="round" />
                {/* 宽厚微笑与腮红 */}
                <path d="M84 106 Q130 124 176 106" fill="none" stroke={activeSkin.carvingColor} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.8" />
                <ellipse cx="76" cy="108" rx="9" ry="5" fill={activeSkin.carvingColor} fillOpacity="0.22" />
                <ellipse cx="184" cy="108" rx="9" ry="5" fill={activeSkin.carvingColor} fillOpacity="0.22" />
                {/* 腹部莲花暗纹 */}
                <ellipse cx="130" cy="144" rx="46" ry="18" fill={activeSkin.highlightColor} fillOpacity="0.25" stroke={activeSkin.carvingColor} strokeOpacity="0.35" strokeWidth="1.2" />
                <path d="M130 132 C124 140, 124 150, 130 156 C136 150, 136 140, 130 132 Z" fill="none" stroke={activeSkin.carvingColor} strokeOpacity="0.65" strokeWidth="1.3" />
                <path d="M122 146 C116 142, 118 134, 126 138 M138 146 C144 142, 142 134, 134 138" fill="none" stroke={activeSkin.carvingColor} strokeOpacity="0.55" strokeWidth="1.3" />
              </>
            )}

            {state.shape === 'lotus' && (
              <>
                {/* 清莲禅珠：盛放莲瓣托起圆润禅珠 */}
                <path d="M130 166 C94 166, 62 146, 52 114 C78 118, 102 134, 130 156 Z" fill={activeSkin.tailFill} stroke={activeSkin.strokeColor} strokeOpacity="0.5" strokeWidth="1.3" />
                <path d="M130 166 C166 166, 198 146, 208 114 C182 118, 158 134, 130 156 Z" fill={activeSkin.tailFill} stroke={activeSkin.strokeColor} strokeOpacity="0.5" strokeWidth="1.3" />
                <path d="M130 168 C96 158, 76 126, 80 86 C104 98, 120 124, 130 156 Z" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.55" strokeWidth="1.3" />
                <path d="M130 168 C164 158, 184 126, 180 86 C156 98, 140 124, 130 156 Z" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.55" strokeWidth="1.3" />
                {/* 中央悬浮圆润禅珠 */}
                <circle cx="130" cy="86" r="40" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.65" strokeWidth="1.6" />
                <ellipse cx="116" cy="70" rx="16" ry="9" transform="rotate(-24 116 70)" fill="url(#muyuHighlight)" />
                <circle cx="130" cy="86" r="24" fill="none" stroke={activeSkin.carvingColor} strokeOpacity="0.45" strokeDasharray="3 4" strokeWidth="1.2" />
                {/* 中心花瓣护托 */}
                <path d="M130 168 C110 150, 108 122, 130 108 C152 122, 150 150, 130 168 Z" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.65" strokeWidth="1.4" />
              </>
            )}

            {state.shape === 'ingot' && (
              <>
                {/* 聚财元宝：双翘船翼 + 圆拱金锭 + 中央「福」印 */}
                <ellipse cx="130" cy="82" rx="46" ry="30" fill="url(#muyuWood)" stroke={activeSkin.strokeColor} strokeOpacity="0.6" strokeWidth="1.5" />
                <path d="M98 68 C112 56, 148 56, 162 68 C146 64, 114 64, 98 68 Z" fill="url(#muyuHighlight)" />
                <path
                  d="M36 92 C48 80, 68 86, 86 102 C104 114, 156 114, 174 102 C192 86, 212 80, 224 92 C216 146, 184 170, 130 170 C76 170, 44 146, 36 92 Z"
                  fill="url(#muyuWood)"
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.65"
                  strokeWidth="1.6"
                />
                <path d="M54 108 Q130 130 206 108" fill="none" stroke={activeSkin.carvingColor} strokeOpacity="0.45" strokeWidth="1.4" />
                <circle cx="130" cy="138" r="19" fill={activeSkin.slitColor} fillOpacity="0.35" stroke={activeSkin.carvingColor} strokeOpacity="0.65" strokeWidth="1.4" />
                <text
                  x="130"
                  y="145"
                  textAnchor="middle"
                  fill={activeSkin.carvingColor}
                  fontSize="19"
                  fontFamily="serif"
                  fontWeight="600"
                >
                  福
                </text>
              </>
            )}

            {state.shape === 'cyber' && (
              <>
                {/* 几何鱼灵：低多边形切面木鱼 + 发光能量核心 */}
                <polygon
                  points="44,126 68,66 128,40 194,56 222,108 198,158 130,172 64,158"
                  fill="url(#muyuWood)"
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.7"
                  strokeWidth="1.6"
                />
                <g stroke={activeSkin.carvingColor} strokeOpacity="0.38" fill="none" strokeWidth="1.1">
                  <polyline points="68,66 112,92 128,40" />
                  <polyline points="194,56 154,90 128,40" />
                  <polyline points="112,92 154,90 222,108" />
                  <polyline points="64,158 112,92 130,172" />
                  <polyline points="198,158 154,90 130,172" />
                </g>
                {/* 几何发声槽与核心 */}
                <polygon
                  points="54,125 162,119 178,128 162,135 56,133"
                  fill={activeSkin.slitColor}
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <polygon
                  points="173,116 184,126 173,136 162,126"
                  fill={activeSkin.carvingColor}
                  fillOpacity="0.82"
                />
                <polygon
                  points="216,96 240,86 232,110 240,130 214,124"
                  fill={activeSkin.tailFill}
                  stroke={activeSkin.strokeColor}
                  strokeOpacity="0.65"
                  strokeWidth="1.3"
                />
              </>
            )}
          </svg>
        </button>

        <p className="text-[11px] tracking-[0.18em] text-stone-500 mt-1">
          {autoRunning ? '自动禅诵中 · 轻触木鱼可同步合敲' : '轻触木鱼静心积福 · 亦支持空格 / 摇一摇'}
        </p>
      </div>

      {/* 底部固定操作区：飘字文案 + 自动敲击 + 记录 */}
      <div className="shrink-0 space-y-2.5 pt-2 border-t border-stone-800/80">
        {/* 飘字文案横滑选择 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {PRESET_MANTRAS.map((m) => {
            const active = state.mantra === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, mantra: m }))}
                className={`shrink-0 px-2.5 py-1 text-[11px] border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C8A96E]/80 bg-[#C8A96E]/15 text-[#E8CE96]'
                    : 'border-stone-800 bg-[#12100E] text-stone-400 hover:text-stone-200'
                }`}
              >
                {m}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setCustomDraft(state.mantra);
              setCustomOpen(true);
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] border border-stone-800 bg-[#12100E] text-stone-400 hover:text-[#DFC186] cursor-pointer"
          >
            <Edit3 className="w-3 h-3" />
            <span>自定义</span>
          </button>
        </div>

        {/* 主控制栏：自动敲击 + 速度 + 记入史册 + 清零 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRunning((v) => !v)}
            className={`flex-1 py-2.5 px-3 border flex items-center justify-center gap-2 text-xs tracking-[0.18em] font-serif-cn transition-colors cursor-pointer ${
              autoRunning
                ? 'border-[#C8A96E] bg-[#C8A96E]/20 text-[#F4EFE4]'
                : 'border-[#C8A96E]/55 bg-[#1B1611] text-[#E8CE96] hover:bg-[#C8A96E]/15'
            }`}
          >
            {autoRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>暂停自动禅诵</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>自动禅诵</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setAutoSpeedIdx((i) => (i + 1) % AUTO_SPEEDS.length)}
            title="切换自动敲击节奏"
            className="px-3 py-2.5 border border-stone-800 bg-[#12100E] text-[11px] text-stone-300 hover:border-[#C8A96E]/50 hover:text-[#DFC186] transition-colors cursor-pointer whitespace-nowrap"
          >
            {AUTO_SPEEDS[autoSpeedIdx].label}
          </button>

          <button
            type="button"
            onClick={handleSaveRecord}
            disabled={sessionCount === 0}
            className="px-3 py-2.5 border border-stone-800 bg-[#12100E] text-[11px] text-stone-300 hover:border-[#C8A96E]/50 hover:text-[#DFC186] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
          >
            {savedTip ? <Check className="w-3.5 h-3.5 text-[#DFC186]" /> : null}
            <span>{savedTip ? '已回向' : '记入功德'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetToday}
            title="清零今日功德"
            aria-label="清零今日功德"
            className="p-2.5 border border-stone-800 bg-[#12100E] text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 木鱼形象 & 材质切换抽屉 */}
      {skinPickerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setSkinPickerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md mx-auto border-t border-[#C8A96E]/45 bg-[#151210] p-4 pb-7 space-y-4 animate-fade-up max-h-[78vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-800/80 pb-2">
              <div className="flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#DFC186]" />
                <span className="font-serif-cn text-xs tracking-[0.2em] text-[#E8CE96]">
                  木鱼形象与材质（30 种搭配）
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSkinPickerOpen(false)}
                className="text-stone-500 hover:text-stone-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. 形象选择（6 款造型） */}
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.16em] text-stone-400">选择形象</p>
              <div className="grid grid-cols-3 gap-2">
                {MUYU_SHAPES.map((sh) => {
                  const selected = sh.id === state.shape;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => {
                        setState((prev) => ({ ...prev, shape: sh.id }));
                        haptics.light();
                        playMuyuSound(soundEnabled, state.timbre);
                      }}
                      className={`p-2.5 border text-center transition-all cursor-pointer ${
                        selected
                          ? 'border-[#C8A96E] bg-[#C8A96E]/18 text-[#F4EFE4]'
                          : 'border-stone-800/90 bg-[#100E0C] text-stone-300 hover:border-[#C8A96E]/45'
                      }`}
                    >
                      <p className="font-serif-cn text-xs font-semibold tracking-[0.12em]">
                        {sh.name}
                      </p>
                      <p className="text-[10px] text-stone-500 mt-0.5">{sh.tag}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 材质皮肤（5 款质地） */}
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.16em] text-stone-400">选择材质皮肤</p>
              <div className="grid grid-cols-2 gap-2">
                {MUYU_SKINS.map((s) => {
                  const selected = s.id === state.skin;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setState((prev) => ({ ...prev, skin: s.id }));
                        haptics.light();
                        playMuyuSound(soundEnabled, state.timbre);
                      }}
                      className={`flex items-center gap-2.5 p-2.5 border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#C8A96E] bg-[#C8A96E]/18 text-[#F4EFE4]'
                          : 'border-stone-800/90 bg-[#100E0C] text-stone-300 hover:border-[#C8A96E]/45'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full shrink-0 border border-white/20 shadow-inner"
                        style={{ background: s.swatch }}
                      />
                      <div className="min-w-0">
                        <p className="font-serif-cn text-xs font-semibold tracking-[0.12em]">
                          {s.name}
                        </p>
                        <p className="text-[10px] text-stone-500 mt-0.5">{s.tag}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 自定义飘字弹窗 */}
      {customOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xs border border-[#C8A96E]/45 bg-[#151210] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-serif-cn text-xs tracking-[0.2em] text-[#E8CE96]">
                自定义功德飘字
              </span>
              <button
                type="button"
                onClick={() => setCustomOpen(false)}
                className="text-stone-500 hover:text-stone-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              maxLength={12}
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveCustomMantra();
              }}
              placeholder="例如：暴富 +1 / 焦虑 -1"
              className="w-full px-3 py-2 text-xs bg-[#0E0C0A] border border-stone-800 text-[#F4EFE4] focus:outline-none focus:border-[#C8A96E]"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCustomOpen(false)}
                className="px-3 py-1.5 text-xs border border-stone-800 text-stone-400 cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveCustomMantra}
                className="px-3.5 py-1.5 text-xs border border-[#C8A96E]/75 bg-[#C8A96E]/15 text-[#E8CE96] cursor-pointer"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
