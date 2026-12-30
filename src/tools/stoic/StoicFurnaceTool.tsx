import React, { useState, useRef, useEffect } from 'react';
import {
  Flame,
  Plus,
  X,
  RotateCcw,
  Check,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import type { ToolProps } from '../types';
import {
  QUICK_UNCONTROLLABLES,
  QUICK_CONTROLLABLES,
  STOIC_QUOTES,
  type StoicQuote,
} from './stoicData';
import { haptics } from '../../shared/haptics';
import { playFireBurnSound } from '../../shared/audio';
import { randomInt } from '../../shared/random';

const BURN_COUNT_KEY = 'shunyi_stoic_burned_count_v1';

function loadBurnCount(): number {
  try {
    const raw = localStorage.getItem(BURN_COUNT_KEY);
    return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'ember' | 'ash' | 'flame';
  hue: number;
}

/**
 * HTML5 Canvas 火星、焰舌与飘散灰烬粒子引擎
 */
const FurnaceParticleCanvas: React.FC<{ active: boolean }> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const particles: EmberParticle[] = [];
    let rafId = 0;
    let frame = 0;

    const spawn = () => {
      const originX = W / 2 + (Math.random() - 0.5) * 110;
      const originY = H * 0.66 + (Math.random() - 0.5) * 24;
      const r = Math.random();
      const kind: EmberParticle['kind'] = r < 0.52 ? 'ember' : r < 0.78 ? 'flame' : 'ash';

      particles.push({
        x: originX,
        y: originY,
        vx: (Math.random() - 0.5) * (kind === 'ash' ? 1.1 : 1.5),
        vy: -(kind === 'flame' ? 2.4 + Math.random() * 2.2 : 1.2 + Math.random() * 2.1),
        size:
          kind === 'flame'
            ? 8 + Math.random() * 14
            : kind === 'ember'
              ? 1.6 + Math.random() * 2.6
              : 2.2 + Math.random() * 3.5,
        alpha: 1,
        life: 0,
        maxLife: kind === 'flame' ? 28 + Math.random() * 18 : 55 + Math.random() * 45,
        kind,
        hue: 16 + Math.random() * 32,
      });
    };

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, W, H);

      // 前 115 帧持续旺盛燃烧，之后逐渐余烬熄灭
      if (frame < 115) {
        const count = frame < 80 ? 5 : 2;
        for (let i = 0; i < count; i++) spawn();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        p.x += p.vx + Math.sin(p.life * 0.14 + i) * 0.45;
        p.y += p.vy;
        p.vy *= 0.992;
        p.alpha = Math.sin((1 - progress) * Math.PI * 0.5);

        if (p.kind === 'flame') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1 - progress * 0.4));
          grad.addColorStop(0, `hsla(${p.hue + 14}, 95%, 72%, ${p.alpha * 0.55})`);
          grad.addColorStop(0.55, `hsla(${p.hue}, 90%, 50%, ${p.alpha * 0.25})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'ember') {
          ctx.fillStyle = `hsla(${p.hue + 18}, 100%, 76%, ${p.alpha})`;
          ctx.shadowColor = `hsla(${p.hue}, 100%, 55%, ${p.alpha})`;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - progress * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = `rgba(186, 178, 166, ${p.alpha * 0.45})`;
          ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
    />
  );
};

export const StoicFurnaceTool: React.FC<ToolProps> = ({ soundEnabled, onRecord }) => {
  const [phase, setPhase] = useState<'compose' | 'burning' | 'serene'>('compose');
  const [worries, setWorries] = useState<string[]>([]);
  const [worryInput, setWorryInput] = useState('');
  const [actions, setActions] = useState<string[]>([]);
  const [actionInput, setActionInput] = useState('');
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>({});
  const [quote, setQuote] = useState<StoicQuote>(() => STOIC_QUOTES[0]);
  const [totalBurned, setTotalBurned] = useState<number>(() => loadBurnCount());

  const burnTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burnTimerRef.current) window.clearTimeout(burnTimerRef.current);
    };
  }, []);

  const addWorry = (text: string) => {
    const clean = text.trim().slice(0, 32);
    if (!clean || worries.length >= 5 || worries.includes(clean)) return;
    haptics.light();
    setWorries((prev) => [...prev, clean]);
    setWorryInput('');
  };

  const addAction = (text: string) => {
    const clean = text.trim().slice(0, 32);
    if (!clean || actions.length >= 3 || actions.includes(clean)) return;
    haptics.light();
    setActions((prev) => [...prev, clean]);
    setActionInput('');
  };

  const handleIgnite = () => {
    const finalWorries =
      worryInput.trim() && worries.length < 5
        ? [...worries, worryInput.trim().slice(0, 32)]
        : worries;
    if (finalWorries.length === 0) return;

    const finalActions =
      actionInput.trim() && actions.length < 3
        ? [...actions, actionInput.trim().slice(0, 32)]
        : actions;

    setWorries(finalWorries);
    setActions(finalActions);
    setWorryInput('');
    setActionInput('');
    setCheckedActions({});

    const nextQuote = STOIC_QUOTES[randomInt(0, STOIC_QUOTES.length - 1)];
    setQuote(nextQuote);
    setPhase('burning');
    haptics.medium();
    playFireBurnSound(soundEnabled);

    burnTimerRef.current = window.setTimeout(() => {
      const nextCount = totalBurned + finalWorries.length;
      setTotalBurned(nextCount);
      try {
        localStorage.setItem(BURN_COUNT_KEY, String(nextCount));
      } catch {
        // ignore
      }
      setPhase('serene');
      haptics.success();

      onRecord({
        toolId: 'stoic',
        toolName: '观心焚炉',
        resultLabel: `已焚化 ${finalWorries.length} 缕妄念`,
        resultBadge: nextQuote.author,
        tone: 'positive',
        question: finalWorries.join(' / '),
        detail: `${nextQuote.text} —— ${nextQuote.author}`,
      });
    }, 2450);
  };

  const handleReset = () => {
    if (burnTimerRef.current) window.clearTimeout(burnTimerRef.current);
    setWorries([]);
    setActions([]);
    setWorryInput('');
    setActionInput('');
    setCheckedActions({});
    setPhase('compose');
  };

  const canIgnite = worries.length > 0 || worryInput.trim().length > 0;

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col w-full max-w-md mx-auto px-4 pt-1 pb-2">
      {/* 顶部标题与累计焚化计数 */}
      <div className="shrink-0 flex items-center justify-between border-b border-stone-800/80 pb-2">
        <div className="flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-[#E67B6B]" />
          <span className="font-serif-cn text-sm tracking-[0.2em] text-[#F2ECE0]">
            观心焚炉
          </span>
          <span className="text-[10px] tracking-[0.14em] text-stone-500">
            斯多葛二分仪
          </span>
        </div>
        <span className="text-[10.5px] text-[#DFC186]/80 tabular-nums">
          已焚 {totalBurned} 念
        </span>
      </div>

      {/* 阶段 1：二分拆解（不可控投入焚化 / 可控留作笃行） */}
      {phase === 'compose' && (
        <>
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-3 space-y-4">
            {/* 一、不可控之念（焚化区） */}
            <div className="border border-[#B64232]/40 bg-gradient-to-b from-[#1A1210] to-[#120E0D] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-serif-cn text-xs tracking-[0.18em] text-[#E68A7B] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>我无法控制的（投入焚炉）</span>
                </span>
                <span className="text-[10px] text-stone-500">{worries.length}/5</span>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={32}
                  value={worryInput}
                  onChange={(e) => setWorryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addWorry(worryInput);
                    }
                  }}
                  placeholder="写下让你焦虑内耗、却无法掌控的事…"
                  className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-[#0E0B0A] border border-stone-800 text-[#F4EFE4] placeholder:text-stone-500 focus:outline-none focus:border-[#E67B6B]/70"
                />
                <button
                  type="button"
                  onClick={() => addWorry(worryInput)}
                  disabled={!worryInput.trim() || worries.length >= 5}
                  className="px-2.5 border border-[#B64232]/60 bg-[#B64232]/15 text-[#F0A498] disabled:opacity-35 cursor-pointer"
                  aria-label="添加不可控烦恼"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* 快捷妄念标签 */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_UNCONTROLLABLES.filter((q) => !worries.includes(q))
                  .slice(0, 4)
                  .map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => addWorry(q)}
                      disabled={worries.length >= 5}
                      className="text-[10.5px] px-2 py-0.5 border border-stone-800 bg-[#110E0C] text-stone-400 hover:border-[#B64232]/55 hover:text-[#F0A498] transition-colors cursor-pointer disabled:opacity-30"
                    >
                      + {q}
                    </button>
                  ))}
              </div>

              {/* 已放入的宣纸烦恼笺 */}
              {worries.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  {worries.map((w, idx) => (
                    <div
                      key={`${w}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 bg-gradient-to-r from-[#F4EAD2] to-[#E9D9B8] text-[#2A2016] border border-[#C6AE7C] shadow-sm"
                    >
                      <span className="font-serif-cn text-xs tracking-[0.06em] truncate">
                        {w}
                      </span>
                      <button
                        type="button"
                        onClick={() => setWorries((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[#7A613B] hover:text-[#B64232] shrink-0 cursor-pointer"
                        aria-label="移除"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 二、我可控之事（今日笃行，选填） */}
            <div className="border border-[#C8A96E]/35 bg-[#13110F] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-serif-cn text-xs tracking-[0.18em] text-[#DFC186] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>我能掌控的一小步（选填留存）</span>
                </span>
                <span className="text-[10px] text-stone-500">{actions.length}/3</span>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={32}
                  value={actionInput}
                  onChange={(e) => setActionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addAction(actionInput);
                    }
                  }}
                  placeholder="此刻我能稳稳做到的一件具体小事…"
                  className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-[#0D0B0A] border border-stone-800 text-[#F4EFE4] placeholder:text-stone-500 focus:outline-none focus:border-[#C8A96E]/70"
                />
                <button
                  type="button"
                  onClick={() => addAction(actionInput)}
                  disabled={!actionInput.trim() || actions.length >= 3}
                  className="px-2.5 border border-[#C8A96E]/55 bg-[#C8A96E]/15 text-[#E8CE96] disabled:opacity-35 cursor-pointer"
                  aria-label="添加可控行动"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_CONTROLLABLES.filter((q) => !actions.includes(q))
                  .slice(0, 3)
                  .map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => addAction(q)}
                      disabled={actions.length >= 3}
                      className="text-[10.5px] px-2 py-0.5 border border-stone-800 bg-[#100E0C] text-stone-400 hover:border-[#C8A96E]/55 hover:text-[#DFC186] transition-colors cursor-pointer disabled:opacity-30"
                    >
                      + {q}
                    </button>
                  ))}
              </div>

              {actions.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  {actions.map((a, idx) => (
                    <div
                      key={`${a}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 border border-[#C8A96E]/35 bg-[#C8A96E]/08 text-[#F2ECE0]"
                    >
                      <span className="text-xs truncate">✦ {a}</span>
                      <button
                        type="button"
                        onClick={() => setActions((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-stone-500 hover:text-stone-300 shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 pt-2 border-t border-stone-800/80">
            <button
              type="button"
              onClick={handleIgnite}
              disabled={!canIgnite}
              className="w-full py-3 border border-[#D4624B]/75 bg-gradient-to-r from-[#5E2018]/75 via-[#8B2E21]/80 to-[#5E2018]/75 hover:brightness-110 text-[#FFF4E8] font-serif-cn text-sm tracking-[0.26em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-35"
            >
              <Flame className="w-4 h-4 text-[#F7B673]" />
              <span>投入古铜炉 · 焚化妄念</span>
            </button>
          </div>
        </>
      )}

      {/* 阶段 2：古铜观心炉 + 宣纸焚化 + Canvas 火星灰烬 */}
      {phase === 'burning' && (
        <div className="flex-1 min-h-0 relative flex flex-col items-center justify-center overflow-hidden select-none">
          <FurnaceParticleCanvas active />

          {/* 暖橙炉火环境光 */}
          <div
            className="pointer-events-none absolute w-72 h-72 rounded-full animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(235,118,52,0.28) 0%, rgba(182,66,50,0.12) 48%, transparent 74%)',
            }}
          />

          {/* 正在焚化化灰的烦恼宣纸笺 */}
          <div className="relative z-10 space-y-2 w-64 mb-8">
            {worries.map((w, idx) => (
              <div
                key={`${w}-${idx}`}
                className="px-3.5 py-2 text-center font-serif-cn text-xs tracking-[0.12em] text-[#3A2212] border border-[#E88D4F]/70 shadow-[0_0_24px_rgba(235,112,48,0.65)] transition-all duration-[2200ms] ease-in"
                style={{
                  background:
                    'linear-gradient(180deg, #F4E7C8 0%, #E79B55 62%, #471F14 100%)',
                  transform: `translateY(${18 + idx * 6}px) scale(0.84)`,
                  opacity: 0.14,
                  filter: 'blur(1.5px)',
                }}
              >
                {w}
              </div>
            ))}
          </div>

          {/* 古铜三足观心炉 SVG */}
          <svg
            viewBox="0 0 240 135"
            className="relative z-10 w-56 h-32 drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)]"
          >
            <defs>
              <linearGradient id="bronzeBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#261D17" />
                <stop offset="35%" stopColor="#6B5138" />
                <stop offset="65%" stopColor="#423123" />
                <stop offset="100%" stopColor="#1B1410" />
              </linearGradient>
              <radialGradient id="coalGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFD27D" />
                <stop offset="55%" stopColor="#DF622C" />
                <stop offset="100%" stopColor="#3B1209" />
              </radialGradient>
            </defs>
            {/* 炉耳 */}
            <path d="M46 42 C24 38, 22 68, 44 70" fill="none" stroke="#8C6D46" strokeWidth="6" strokeLinecap="round" />
            <path d="M194 42 C216 38, 218 68, 196 70" fill="none" stroke="#8C6D46" strokeWidth="6" strokeLinecap="round" />
            {/* 三足 */}
            <path d="M74 96 L64 126" stroke="#4D3A28" strokeWidth="10" strokeLinecap="round" />
            <path d="M166 96 L176 126" stroke="#4D3A28" strokeWidth="10" strokeLinecap="round" />
            <path d="M120 100 L120 128" stroke="#3A2B1D" strokeWidth="9" strokeLinecap="round" />
            {/* 炉身 */}
            <path
              d="M44 40 L196 40 C198 86, 172 106, 120 106 C68 106, 42 86, 44 40 Z"
              fill="url(#bronzeBody)"
              stroke="#C8A96E"
              strokeOpacity="0.45"
              strokeWidth="1.3"
            />
            {/* 炉口炭火炽光 */}
            <ellipse cx="120" cy="40" rx="76" ry="13" fill="url(#coalGlow)" stroke="#DFC186" strokeOpacity="0.55" strokeWidth="1.2" />
            {/* 炉身回纹暗饰 */}
            <path d="M62 66 H178 M68 74 H172" stroke="#C8A96E" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="6 4" />
          </svg>

          <p className="relative z-10 mt-4 font-serif-cn text-xs tracking-[0.32em] text-[#F2C38E] animate-pulse">
            妄 念 化 烟 · 归 于 尘 土
          </p>
        </div>
      )}

      {/* 阶段 3：尘埃落定 · 澄明箴言 + 可控清单 */}
      {phase === 'serene' && (
        <>
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-4 space-y-4 animate-fade-up">
            {/* 澄明先贤箴言卡 */}
            <div className="border border-[#C8A96E]/45 bg-gradient-to-b from-[#181410] via-[#13100E] to-[#0E0C0A] p-5 space-y-4 text-center relative">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] tracking-[0.24em] text-[#C8A96E]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>尘埃落定 · 不可控之事已随风散</span>
              </div>

              <blockquote className="font-serif-cn text-[17px] leading-[1.75] tracking-[0.1em] text-[#F6F0E4] px-1">
                「{quote.text}」
              </blockquote>

              <p className="text-[11px] tracking-[0.16em] text-[#DFC186]/80">
                —— {quote.author} · {quote.source}
              </p>

              <p className="text-xs leading-relaxed text-stone-400 border-t border-stone-800/80 pt-3 font-serif-cn">
                {quote.reflection}
              </p>
            </div>

            {/* 留存下来的「今日可控一小步」打卡单 */}
            {actions.length > 0 && (
              <div className="border border-stone-800/90 bg-[#12100E] p-3.5 space-y-2.5">
                <p className="font-serif-cn text-xs tracking-[0.18em] text-[#DFC186] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>此刻握在手中的可控行动</span>
                </p>
                <div className="space-y-2">
                  {actions.map((act, idx) => {
                    const done = Boolean(checkedActions[idx]);
                    return (
                      <button
                        key={`${act}-${idx}`}
                        type="button"
                        onClick={() => {
                          haptics.light();
                          setCheckedActions((prev) => ({ ...prev, [idx]: !prev[idx] }));
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 border text-left text-xs transition-all cursor-pointer ${
                          done
                            ? 'border-[#C8A96E]/60 bg-[#C8A96E]/12 text-stone-400 line-through'
                            : 'border-stone-800 bg-[#15120F] text-[#EFE9DC] hover:border-[#C8A96E]/45'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 shrink-0 border flex items-center justify-center ${
                            done
                              ? 'border-[#DFC186] bg-[#C8A96E]/30 text-[#F4EFE4]'
                              : 'border-stone-600'
                          }`}
                        >
                          {done && <Check className="w-3 h-3" />}
                        </span>
                        <span>{act}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="shrink-0 pt-2 border-t border-stone-800/80">
            <button
              type="button"
              onClick={handleReset}
              className="w-full py-2.5 border border-[#C8A96E]/55 bg-[#C8A96E]/12 hover:bg-[#C8A96E]/20 text-[#F4EFE4] font-serif-cn text-xs tracking-[0.24em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>再焚一念 · 保持澄明</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
