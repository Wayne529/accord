import React, { useEffect, useRef, useState } from 'react';
import type { SortingResult } from './hogwartsData';
import { playMagicWhisperSound, playSortingRevealSound } from '../../shared/audio';
import { haptics } from '../../shared/haptics';

interface SortingHatEffectProps {
  result: SortingResult;
  soundEnabled: boolean;
  onComplete: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  mode: 'ambient' | 'burst';
}

export const SortingHatEffect: React.FC<SortingHatEffectProps> = ({
  result,
  soundEnabled,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stage, setStage] = useState<'whisper1' | 'whisper2' | 'whisper3' | 'reveal'>('whisper1');
  const [ringPulse, setRingPulse] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const base = import.meta.env.BASE_URL;
  const hatImg = `${base}hogwarts/sorting-hat.jpg`;
  const crestImg = `${base}hogwarts/${result.winner.id}.jpg`;

  const lines = {
    whisper1: '「嗯……让我好好看看你的内心……」',
    whisper2: result.isHatstall
      ? `「真难办……${result.winner.name}与${result.runnerUp.name}都在呼唤你……」`
      : `「${result.winner.hatWhisper}」`,
    whisper3: '「既然如此，我决定了——」',
    reveal: `${result.winner.name}！`,
  };

  // 分镜时间轴：分院帽思考 -> 宣判瞬间粒子爆发并揭晓学院盾徽 -> 自动进入完整录取卡
  useEffect(() => {
    playMagicWhisperSound(soundEnabled);
    haptics.light();

    const t1 = window.setTimeout(() => {
      setStage('whisper2');
      haptics.light();
    }, 1100);

    const t2 = window.setTimeout(() => {
      setStage('whisper3');
      haptics.light();
    }, 2350);

    const t3 = window.setTimeout(() => {
      setStage('reveal');
      setRingPulse(true);
      playSortingRevealSound(soundEnabled);
      haptics.success();
    }, 3250);

    const t4 = window.setTimeout(() => {
      onCompleteRef.current();
    }, 5250);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [soundEnabled]);

  // 魔法星尘 + 宣判粒子光雨 Canvas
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

    const particles: Particle[] = [];
    const goldPalette = ['#E8CE96', '#C8A96E', '#FFF1C8', '#A68042'];

    for (let i = 0; i < 48; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.48,
        vy: -0.28 - Math.random() * 0.55,
        size: 1.2 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.55,
        decay: 0,
        color: goldPalette[i % goldPalette.length],
        mode: 'ambient',
      });
    }

    let burstSpawned = false;
    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (stage === 'reveal' && !burstSpawned) {
        burstSpawned = true;
        const cx = w / 2;
        const cy = h * 0.4;
        const colors = result.winner.particleColors;
        for (let i = 0; i < 165; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.4 + Math.random() * 9.2;
          particles.push({
            x: cx + (Math.random() - 0.5) * 20,
            y: cy + (Math.random() - 0.5) * 20,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.2,
            size: 1.8 + Math.random() * 3.8,
            alpha: 1,
            decay: 0.01 + Math.random() * 0.012,
            color: colors[i % colors.length],
            mode: 'burst',
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.mode === 'ambient') {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = h + 10;
            p.x = Math.random() * w;
          }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.11;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = p.mode === 'burst' ? 12 : 6;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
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
          ? `radial-gradient(ellipse 75% 55% at 50% 40%, ${result.winner.primaryColor}68 0%, #090807 68%, #040404 100%)`
          : 'radial-gradient(ellipse 68% 48% at 50% 42%, rgba(92, 66, 34, 0.34) 0%, #070605 64%, #020202 100%)',
        transition: 'background 0.8s ease',
      }}
    >
      {/* 预加载学院院徽，确保宣判瞬间零延迟出现 */}
      <img src={crestImg} alt="" className="hidden" aria-hidden="true" />

      {/* 全屏魔法粒子 Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* 宣判魔法扩散光环 */}
      {ringPulse && (
        <div
          className="pointer-events-none absolute w-72 h-72 rounded-full border-2 animate-ping"
          style={{
            borderColor: result.winner.secondaryColor,
            opacity: 0.45,
            animationDuration: '1.2s',
          }}
        />
      )}

      {/* 中央主视觉：电影级古旧分院帽 -> 宣判瞬间华丽蜕变为对应学院 3D 金属盾牌院徽 */}
      <div className="relative z-10 w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
        {/* 背后呼吸魔法暖光 */}
        <div
          className="pointer-events-none absolute inset-4 rounded-full blur-2xl transition-all duration-700"
          style={{
            background: isRevealed
              ? `radial-gradient(circle, ${result.winner.secondaryColor}55 0%, transparent 72%)`
              : 'radial-gradient(circle, rgba(220,176,98,0.28) 0%, transparent 72%)',
          }}
        />

        {/* 分院帽（思考态轻摇呼吸，宣判瞬间淡出收缩） */}
        <img
          src={hatImg}
          alt="霍格沃茨分院帽"
          className={`absolute inset-0 w-full h-full object-contain select-none transition-all duration-700 ${
            isRevealed
              ? 'opacity-0 scale-75 -translate-y-6'
              : 'opacity-100 scale-100 animate-hat-think'
          }`}
          style={{
            mixBlendMode: 'lighten',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 60%, transparent 94%)',
            maskImage: 'radial-gradient(circle at 50% 50%, black 60%, transparent 94%)',
          }}
        />

        {/* 对应学院 3D 盾牌院徽（宣判瞬间从光芒中震撼显现） */}
        <img
          src={crestImg}
          alt={`${result.winner.name}院徽`}
          className={`absolute inset-0 w-full h-full object-contain select-none transition-all duration-700 ${
            isRevealed
              ? 'opacity-100 scale-105'
              : 'opacity-0 scale-50'
          }`}
          style={{
            mixBlendMode: 'lighten',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 62%, transparent 95%)',
            maskImage: 'radial-gradient(circle at 50% 50%, black 62%, transparent 95%)',
            filter: isRevealed
              ? `drop-shadow(0 0 24px ${result.winner.secondaryColor}66)`
              : 'none',
          }}
        />
      </div>

      {/* 台词与震撼宣判大字 */}
      <div className="relative z-10 mt-5 min-h-[112px] flex flex-col items-center text-center max-w-xs">
        {!isRevealed ? (
          <p
            key={stage}
            className="animate-fade-up font-serif-cn text-sm sm:text-base tracking-[0.16em] text-[#EFE9DC] leading-relaxed"
          >
            {lines[stage]}
          </p>
        ) : (
          <div className="animate-fade-up space-y-2">
            <p
              className="text-xs tracking-[0.38em] uppercase font-semibold"
              style={{ color: result.winner.secondaryColor }}
            >
              {result.winner.enName}
            </p>
            <h2 className="font-serif-cn text-4xl font-bold tracking-[0.28em] text-[#FBF5E8] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
              {lines.reveal}
            </h2>
            <p className="text-xs tracking-[0.16em] text-stone-300 pt-1">
              {result.winner.founder}的学院欢迎你
            </p>
          </div>
        )}
      </div>

      {/* 底部跳过 / 进入录取卡 */}
      <button
        type="button"
        onClick={onComplete}
        className="relative z-10 mt-6 text-[11px] tracking-[0.2em] text-stone-500 hover:text-stone-300 transition-colors cursor-pointer"
      >
        {isRevealed ? '查看录取书 →' : '跳过仪式'}
      </button>
    </div>
  );
};
