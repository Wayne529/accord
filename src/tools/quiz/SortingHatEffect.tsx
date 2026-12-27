import React, { useEffect, useRef, useState } from 'react';
import type { SortingResult } from './hogwartsData';
import { playMagicWhisperSound, playSortingRevealSound } from '../../shared/audio';
import { haptics } from '../../shared/haptics';

interface SortingHatEffectProps {
  result: SortingResult;
  soundEnabled: boolean;
  onComplete: () => void;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  decay: number;
  color: string;
  kind: 'ember' | 'star' | 'burst';
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

export const SortingHatEffect: React.FC<SortingHatEffectProps> = ({
  result,
  soundEnabled,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stage, setStage] = useState<'whisper1' | 'whisper2' | 'whisper3' | 'reveal'>('whisper1');
  const [waveActive, setWaveActive] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const base = import.meta.env.BASE_URL;
  const hatImg = `${base}hogwarts/sorting-hat.png`;
  const crestImg = `${base}hogwarts/${result.winner.id}.jpg`;

  const lines = {
    whisper1: '「嗯……别紧张，让我听听你心底的声音……」',
    whisper2: result.isHatstall
      ? `「有意思……${result.winner.name}与${result.runnerUp.name}都在向你低语……」`
      : `「${result.winner.hatWhisper}」`,
    whisper3: '「星辰已定，那么你的归处便是——」',
    reveal: `${result.winner.name}！`,
  };

  useEffect(() => {
    playMagicWhisperSound(soundEnabled);
    haptics.light();

    const t1 = window.setTimeout(() => {
      setStage('whisper2');
      haptics.light();
    }, 1250);

    const t2 = window.setTimeout(() => {
      setStage('whisper3');
      haptics.light();
    }, 2650);

    const t3 = window.setTimeout(() => {
      setStage('reveal');
      setWaveActive(true);
      playSortingRevealSound(soundEnabled);
      haptics.success();
    }, 3650);

    const t4 = window.setTimeout(() => {
      onCompleteRef.current();
    }, 5800);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [soundEnabled]);

  // 烛火余烬 + 四芒星芒 + 宣判魔咒星雨 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const embers: Ember[] = [];
    const candlePalette = ['#F3D598', '#D9A758', '#FFEBC2', '#B97E3B'];

    for (let i = 0; i < 42; i++) {
      embers.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -0.18 - Math.random() * 0.42,
        size: i % 4 === 0 ? 4.2 + Math.random() * 3.5 : 1.1 + Math.random() * 1.9,
        alpha: 0.2 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        decay: 0,
        color: candlePalette[i % candlePalette.length],
        kind: i % 4 === 0 ? 'star' : 'ember',
      });
    }

    let burstSpawned = false;
    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (stage === 'reveal' && !burstSpawned) {
        burstSpawned = true;
        const cx = w / 2;
        const cy = h * 0.41;
        const colors = result.winner.particleColors;
        for (let i = 0; i < 140; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.6 + Math.random() * 7.8;
          embers.push({
            x: cx + (Math.random() - 0.5) * 16,
            y: cy + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.8,
            size: i % 3 === 0 ? 5.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.6,
            alpha: 1,
            phase: Math.random() * Math.PI * 2,
            decay: 0.0085 + Math.random() * 0.011,
            color: colors[i % colors.length],
            kind: i % 3 === 0 ? 'star' : 'burst',
          });
        }
      }

      for (let i = embers.length - 1; i >= 0; i--) {
        const p = embers[i];
        if (p.kind !== 'burst' && p.decay === 0) {
          p.x += p.vx + Math.sin(now * 0.0011 + p.phase) * 0.24;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = h + 12;
            p.x = Math.random() * w;
          }
          if (p.x < -12) p.x = w + 12;
          if (p.x > w + 12) p.x = -12;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.065;
          p.vx *= 0.986;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            embers.splice(i, 1);
            continue;
          }
        }

        const twinkle =
          p.decay === 0 ? 0.65 + 0.35 * Math.sin(now * 0.003 + p.phase) : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * twinkle);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = p.kind === 'star' ? 14 : 7;
        ctx.shadowColor = p.color;
        if (p.kind === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [stage, result.winner.particleColors]);

  const isRevealed = stage === 'reveal';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 overflow-hidden"
      style={{
        background: isRevealed
          ? `radial-gradient(ellipse 78% 58% at 50% 41%, ${result.winner.primaryColor}70 0%, #120D0A 64%, #060403 100%)`
          : 'radial-gradient(ellipse 68% 52% at 50% 42%, rgba(118, 76, 32, 0.34) 0%, #0D0906 62%, #050302 100%)',
        transition: 'background 1.1s ease',
      }}
    >
      <img src={crestImg} alt="" className="hidden" aria-hidden="true" />

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* 古典星盘魔法阵法环（低饱和古铜金，双环反向缓慢流转） */}
      <div className="pointer-events-none relative z-10 w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
        <svg
          viewBox="0 0 320 320"
          className={`absolute inset-0 w-full h-full animate-arcane-cw transition-opacity duration-1000 ${
            isRevealed ? 'opacity-45' : 'opacity-28'
          }`}
          aria-hidden="true"
        >
          <circle
            cx="160"
            cy="160"
            r="146"
            fill="none"
            stroke={isRevealed ? result.winner.secondaryColor : '#C8A464'}
            strokeWidth="0.9"
            strokeDasharray="3 7"
          />
          <circle
            cx="160"
            cy="160"
            r="134"
            fill="none"
            stroke={isRevealed ? result.winner.secondaryColor : '#C8A464'}
            strokeWidth="0.6"
            opacity="0.7"
          />
          {/* 八方位古星芒刻度 */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 160 160)`}>
              <line
                x1="160"
                y1="14"
                x2="160"
                y2="26"
                stroke={isRevealed ? result.winner.secondaryColor : '#DFC186'}
                strokeWidth="1"
              />
              <polygon
                points="160,6 162.5,11 160,14 157.5,11"
                fill={isRevealed ? result.winner.secondaryColor : '#DFC186'}
                opacity="0.75"
              />
            </g>
          ))}
        </svg>

        <svg
          viewBox="0 0 320 320"
          className={`absolute inset-5 w-[calc(100%-2.5rem)] h-[calc(100%-2.5rem)] animate-arcane-ccw transition-opacity duration-1000 ${
            isRevealed ? 'opacity-40' : 'opacity-22'
          }`}
          aria-hidden="true"
        >
          <circle
            cx="160"
            cy="160"
            r="128"
            fill="none"
            stroke="#DFC186"
            strokeWidth="0.7"
            strokeDasharray="14 8 2 8"
          />
        </svg>

        {/* 宣判瞬间柔光魔法波纹（柔和扩散，替代生硬 ping） */}
        {waveActive && (
          <div
            className="pointer-events-none absolute inset-10 rounded-full border animate-spell-wave"
            style={{
              borderColor: `${result.winner.secondaryColor}AA`,
              boxShadow: `0 0 28px ${result.winner.secondaryColor}55`,
            }}
          />
        )}

        {/* 背后暖烛魔法辉光 */}
        <div
          className="pointer-events-none absolute inset-6 rounded-full blur-2xl transition-all duration-1000"
          style={{
            background: isRevealed
              ? `radial-gradient(circle, ${result.winner.secondaryColor}60 0%, ${result.winner.primaryColor}22 48%, transparent 74%)`
              : 'radial-gradient(circle, rgba(218,162,78,0.34) 0%, rgba(124,72,24,0.12) 52%, transparent 74%)',
          }}
        />

        {/* 古旧分院帽（透明无黑底，有机轻浮呼吸，宣判瞬间化光淡出） */}
        <img
          src={hatImg}
          alt="霍格沃茨分院帽"
          className={`absolute inset-6 w-[calc(100%-3rem)] h-[calc(100%-3rem)] object-contain select-none transition-all duration-1000 ${
            isRevealed
              ? 'opacity-0 scale-90 -translate-y-4 blur-[3px]'
              : 'opacity-100 scale-100 animate-hat-think'
          }`}
        />

        {/* 对应学院古朴壁画院徽（从魔法星芒中缓缓浮现） */}
        <div
          className={`absolute w-48 h-60 p-1.5 border border-[#C8A96E]/60 bg-[#1B130E] shadow-[0_18px_50px_rgba(0,0,0,0.8)] transition-all duration-1000 ${
            isRevealed
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-75 blur-[4px]'
          }`}
          style={{
            boxShadow: isRevealed
              ? `0 18px 50px rgba(0,0,0,0.82), 0 0 36px ${result.winner.secondaryColor}44`
              : undefined,
          }}
        >
          <img
            src={crestImg}
            alt={`${result.winner.name}院徽`}
            className="w-full h-full object-cover select-none"
          />
        </div>
      </div>

      {/* 古籍低语与宣判大字 */}
      <div className="relative z-10 mt-4 min-h-[118px] flex flex-col items-center text-center max-w-xs">
        {!isRevealed ? (
          <div key={stage} className="animate-fade-up space-y-2">
            <p className="text-[10px] tracking-[0.34em] text-[#C8A96E]/65 uppercase">
              ✦ SORTING HAT WHISPER ✦
            </p>
            <p className="font-serif-cn text-[15px] sm:text-base tracking-[0.16em] text-[#F2E7D3] leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              {lines[stage]}
            </p>
          </div>
        ) : (
          <div className="animate-fade-up space-y-2">
            <p
              className="text-xs tracking-[0.38em] uppercase font-semibold"
              style={{ color: result.winner.secondaryColor }}
            >
              ✦ {result.winner.enName} ✦
            </p>
            <h2 className="font-serif-cn text-4xl font-bold tracking-[0.28em] text-[#FBF5E8] drop-shadow-[0_4px_22px_rgba(0,0,0,0.9)]">
              {lines.reveal}
            </h2>
            <p className="font-serif-cn text-xs tracking-[0.18em] text-[#DFC186]/85 pt-1">
              {result.winner.founder}的学院向你敞开大门
            </p>
          </div>
        )}
      </div>

      {/* 底部轻入口 */}
      <button
        type="button"
        onClick={onComplete}
        className="relative z-10 mt-5 text-[11px] font-serif-cn tracking-[0.22em] text-stone-400/80 hover:text-[#E8CE96] transition-colors cursor-pointer"
      >
        {isRevealed ? '展开羊皮纸录取书 →' : '跳过分院仪式'}
      </button>
    </div>
  );
};
