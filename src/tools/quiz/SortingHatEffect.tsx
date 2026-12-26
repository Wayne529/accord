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

  const lines = {
    whisper1: '「嗯……让我好好看看你的内心……」',
    whisper2: result.isHatstall
      ? `「真难办……${result.winner.name}与${result.runnerUp.name}都在呼唤你……」`
      : `「${result.winner.hatWhisper}」`,
    whisper3: '「既然如此，我决定了——」',
    reveal: `${result.winner.name}！`,
  };

  // 分镜时间轴
  useEffect(() => {
    playMagicWhisperSound(soundEnabled);
    haptics.light();

    const t1 = window.setTimeout(() => {
      setStage('whisper2');
      haptics.light();
    }, 1050);

    const t2 = window.setTimeout(() => {
      setStage('whisper3');
      haptics.light();
    }, 2250);

    const t3 = window.setTimeout(() => {
      setStage('reveal');
      setRingPulse(true);
      playSortingRevealSound(soundEnabled);
      haptics.success();
    }, 3150);

    const t4 = window.setTimeout(() => {
      onCompleteRef.current();
    }, 4850);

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

    // 初始星尘
    for (let i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.25 - Math.random() * 0.55,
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
        const cy = h * 0.42;
        const colors = result.winner.particleColors;
        for (let i = 0; i < 150; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.2 + Math.random() * 8.8;
          particles.push({
            x: cx + (Math.random() - 0.5) * 18,
            y: cy + (Math.random() - 0.5) * 18,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.0,
            size: 1.8 + Math.random() * 3.6,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.012,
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
          p.vy += 0.11; // 轻重力下落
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
        ctx.shadowBlur = p.mode === 'burst' ? 10 : 6;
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
          ? `radial-gradient(ellipse 75% 55% at 50% 42%, ${result.winner.primaryColor}66 0%, #100E0C 66%, #090807 100%)`
          : 'radial-gradient(ellipse 70% 50% at 50% 42%, rgba(86, 62, 34, 0.36) 0%, #0E0C0A 64%, #080706 100%)',
        transition: 'background 0.7s ease',
      }}
    >
      {/* 全屏魔法粒子 Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* 宣判扩散光环 */}
      {ringPulse && (
        <div
          className="pointer-events-none absolute w-72 h-72 rounded-full border-2 animate-ping"
          style={{
            borderColor: result.winner.secondaryColor,
            opacity: 0.45,
            animationDuration: '1.15s',
          }}
        />
      )}

      {/* 古旧皮质分院帽 SVG（带摇摆与说话张嘴动效） */}
      <div
        className={`relative z-10 transition-transform duration-700 ${
          isRevealed ? 'scale-110 -translate-y-2' : 'animate-hat-think'
        }`}
      >
        <svg
          viewBox="0 0 260 230"
          className="w-56 h-52 sm:w-64 sm:h-56 drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)]"
          aria-label="霍格沃茨分院帽"
        >
          <defs>
            <linearGradient id="hat-leather" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#6A482F" />
              <stop offset="45%" stopColor="#462D1C" />
              <stop offset="100%" stopColor="#24150C" />
            </linearGradient>
            <linearGradient id="hat-brim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#583923" />
              <stop offset="55%" stopColor="#352013" />
              <stop offset="100%" stopColor="#1D1009" />
            </linearGradient>
            <radialGradient id="hat-glow" cx="50%" cy="55%" r="50%">
              <stop
                offset="0%"
                stopColor={isRevealed ? result.winner.secondaryColor : '#E4B75B'}
                stopOpacity={isRevealed ? '0.55' : '0.18'}
              />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 背后微光 */}
          <circle cx="130" cy="120" r="105" fill="url(#hat-glow)" />

          {/* 宽大波浪帽檐 */}
          <path
            d="M18 182 C46 154, 96 150, 130 154 C172 158, 218 156, 244 184 C216 206, 166 212, 128 208 C84 204, 42 204, 18 182 Z"
            fill="url(#hat-brim)"
            stroke="#1B0F08"
            strokeWidth="2.5"
          />

          {/* 弯折高耸帽身 */}
          <path
            d="M54 170 C62 126, 78 82, 102 46 C116 26, 138 14, 166 18 C154 34, 150 48, 162 60 C176 74, 188 122, 206 172 C164 186, 98 184, 54 170 Z"
            fill="url(#hat-leather)"
            stroke="#1A0E07"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* 古旧补丁与缝线 */}
          <path
            d="M150 84 L174 90 L170 112 L146 108 Z"
            fill="#3B2416"
            stroke="#7B563A"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />

          {/* 皱眉深褶（左眼与右眼） */}
          <path
            d="M84 114 Q102 102 118 118"
            fill="none"
            stroke="#140A05"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M140 116 Q158 102 174 114"
            fill="none"
            stroke="#140A05"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* 眉间高光 */}
          <path
            d="M88 108 Q103 98 116 111"
            fill="none"
            stroke="#8B6242"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* 会张合说话的帽身裂口嘴巴 */}
          <path
            d={
              isRevealed
                ? 'M86 146 Q130 124 176 146 Q130 176 86 146 Z'
                : 'M88 148 Q130 136 172 148 Q130 162 88 148 Z'
            }
            fill="#120804"
            stroke="#7A5437"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            className={isRevealed ? '' : 'animate-hat-mouth'}
          />
        </svg>
      </div>

      {/* 台词与震撼宣判大字 */}
      <div className="relative z-10 mt-6 min-h-[110px] flex flex-col items-center text-center max-w-xs">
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
            <h2
              className="font-serif-cn text-4xl font-bold tracking-[0.28em] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
              style={{ color: '#FBF5E8' }}
            >
              {lines.reveal}
            </h2>
            <p className="text-xs tracking-[0.16em] text-stone-300 pt-1">
              {result.winner.founder}的学院欢迎你
            </p>
          </div>
        )}
      </div>

      {/* 底部轻跳过按钮 */}
      <button
        type="button"
        onClick={onComplete}
        className="relative z-10 mt-8 text-[11px] tracking-[0.2em] text-stone-500 hover:text-stone-300 transition-colors cursor-pointer"
      >
        {isRevealed ? '查看录取结果 →' : '跳过仪式'}
      </button>
    </div>
  );
};
