import React, { useState, useCallback, useRef } from 'react';
import { SlidersHorizontal, RotateCcw, Check } from 'lucide-react';
import { randomBool } from '../../shared/random';
import { playCoinTossSound, playCoinLandSound } from '../../shared/audio';
import { haptics } from '../../shared/haptics';
import { useShake } from '../../shared/useShake';
import type { ToolProps } from '../types';
import { CoinStage3D, type CoinSide } from './CoinStage3D';

const APOLLO_IMG = `${import.meta.env.BASE_URL}textures/coin-apollo.jpg`;
const HERACLES_IMG = `${import.meta.env.BASE_URL}textures/coin-heracles.jpg`;

const PRESETS: Array<[string, string]> = [
  ['正面', '反面'],
  ['去', '不去'],
  ['买', '不买'],
  ['行动', '暂缓'],
];

export const CoinTool: React.FC<ToolProps> = ({
  soundEnabled,
  shakeEnabled,
  onRecord,
  onIsland,
}) => {
  const [side, setSide] = useState<CoinSide>('heads');
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [hasFlipped, setHasFlipped] = useState(false);

  const [headsLabel, setHeadsLabel] = useState('正面');
  const [tailsLabel, setTailsLabel] = useState('反面');
  const [editing, setEditing] = useState(false);
  const [stats, setStats] = useState({ heads: 0, tails: 0 });

  const pendingSideRef = useRef<CoinSide | null>(null);

  const handleFlip = useCallback(() => {
    if (flipping) return;

    const nextSide: CoinSide = randomBool() ? 'heads' : 'tails';
    pendingSideRef.current = nextSide;
    setSide(nextSide);
    setFlipping(true);
    setFlipTrigger((n) => n + 1);
    haptics.light();
    playCoinTossSound(soundEnabled);
    onIsland?.({ mode: 'loading', shortLabel: '起落', title: '一念起落', tone: 'gold' });
  }, [flipping, soundEnabled, onIsland]);

  const handleLand = useCallback(() => {
    playCoinLandSound(soundEnabled);
  }, [soundEnabled]);

  const handleSettled = useCallback(() => {
    const resSide = pendingSideRef.current;
    if (!resSide) {
      setFlipping(false);
      return;
    }

    setFlipping(false);
    setHasFlipped(true);
    haptics.medium();

    setStats((prev) => ({
      heads: prev.heads + (resSide === 'heads' ? 1 : 0),
      tails: prev.tails + (resSide === 'tails' ? 1 : 0),
    }));

    const hText = headsLabel.trim() || '正面';
    const tText = tailsLabel.trim() || '反面';

    onIsland?.({
      mode: 'result',
      title: resSide === 'heads' ? hText : tText,
      subtitle: resSide === 'heads' ? '阿波罗 · 阳面' : '赫拉克勒斯 · 阴面',
      tone: resSide === 'heads' ? 'gold' : 'silver',
      durationMs: 2400,
    });

    onRecord({
      toolId: 'coin',
      toolName: '抛硬币',
      resultLabel: resSide === 'heads' ? hText : tText,
      resultBadge: resSide === 'heads' ? '阿波罗 · 阳' : '赫拉克勒斯 · 阴',
      tone: resSide === 'heads' ? 'positive' : 'neutral',
      detail: `${hText} / ${tText}`,
    });
  }, [headsLabel, tailsLabel, onRecord, onIsland]);

  useShake(handleFlip, shakeEnabled);

  const displayHeads = headsLabel.trim() || '正面';
  const displayTails = tailsLabel.trim() || '反面';
  const total = stats.heads + stats.tails;
  const headsPct = total > 0 ? Math.round((stats.heads / total) * 100) : 50;

  return (
    <div className="relative flex flex-col flex-1 w-full max-w-md mx-auto">
      {/* 顶部古希腊神像双面图例 + 自定义含义开关 */}
      <div className="z-10 px-6 pt-1">
        {!editing ? (
          <div className="flex items-center justify-between gap-2 border-b border-stone-800/80 pb-2 text-xs">
            <div className="flex items-center gap-3 text-stone-400 min-w-0">
              <span className="inline-flex items-center gap-1.5 truncate">
                <img
                  src={APOLLO_IMG}
                  alt="阿波罗金币"
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-[#C8A96E]/60 shrink-0"
                />
                <span className="text-stone-400">阿波罗</span>
                <strong className="text-[#E8CE96] font-medium">{displayHeads}</strong>
              </span>
              <span className="text-stone-700">|</span>
              <span className="inline-flex items-center gap-1.5 truncate">
                <img
                  src={HERACLES_IMG}
                  alt="赫拉克勒斯银币"
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-stone-400/50 shrink-0"
                />
                <span className="text-stone-400">赫拉克勒斯</span>
                <strong className="text-stone-200 font-medium">{displayTails}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1 text-stone-500 hover:text-[#DFC186] transition-colors shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>定意</span>
            </button>
          </div>
        ) : (
          <div className="border-b border-stone-800 pb-3 space-y-2.5 animate-fade-up">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 border-b border-stone-700 pb-1">
                <img
                  src={APOLLO_IMG}
                  alt="阿波罗"
                  className="w-4 h-4 rounded-full object-cover shrink-0"
                />
                <input
                  type="text"
                  value={headsLabel}
                  onChange={(e) => setHeadsLabel(e.target.value)}
                  maxLength={8}
                  placeholder="阿波罗面含义"
                  className="w-full min-w-0 bg-transparent text-sm text-[#EFE9DC] focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2 border-b border-stone-700 pb-1">
                <img
                  src={HERACLES_IMG}
                  alt="赫拉克勒斯"
                  className="w-4 h-4 rounded-full object-cover shrink-0"
                />
                <input
                  type="text"
                  value={tailsLabel}
                  onChange={(e) => setTailsLabel(e.target.value)}
                  maxLength={8}
                  placeholder="赫拉克勒斯面含义"
                  className="w-full min-w-0 bg-transparent text-sm text-[#EFE9DC] focus:outline-none"
                />
              </label>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {PRESETS.map(([h, t]) => (
                  <button
                    key={`${h}-${t}`}
                    type="button"
                    onClick={() => {
                      setHeadsLabel(h);
                      setTailsLabel(t);
                    }}
                    className={`shrink-0 text-[11px] px-2 py-0.5 border transition-colors cursor-pointer ${
                      headsLabel === h && tailsLabel === t
                        ? 'border-[#C8A96E]/70 text-[#DFC186]'
                        : 'border-stone-800 text-stone-500 hover:text-stone-300'
                    }`}
                  >
                    {h} / {t}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1 text-xs text-[#DFC186] shrink-0 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                完成
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 中央全屏沉浸 3D 古希腊神像金属硬币案台 */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleFlip();
        }}
        className="relative flex-1 min-h-[290px] w-full cursor-pointer select-none"
      >
        <CoinStage3D
          side={side}
          flipTrigger={flipTrigger}
          onLand={handleLand}
          onSettled={handleSettled}
        />

        {flipping && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center">
            <span className="font-serif-cn text-xs tracking-[0.4em] text-[#C8A96E]/80 animate-pulse">
              一 念 起 落
            </span>
          </div>
        )}
      </div>

      {/* 底部结果与图例说明区 */}
      <div className="z-10 px-6 pb-3">
        {hasFlipped && !flipping ? (
          <div className="animate-fade-up border-t border-stone-800/90 pt-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={
                    side === 'heads'
                      ? APOLLO_IMG
                      : HERACLES_IMG
                  }
                  alt={side === 'heads' ? '阿波罗' : '赫拉克勒斯'}
                  className={`w-10 h-10 rounded-full object-cover shrink-0 ${
                    side === 'heads'
                      ? 'ring-1 ring-[#C8A96E]/70'
                      : 'ring-1 ring-stone-400/60'
                  }`}
                />
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-serif-cn text-base font-semibold tracking-[0.18em] ${
                        side === 'heads' ? 'text-[#E8CE96]' : 'text-stone-100'
                      }`}
                    >
                      {side === 'heads' ? displayHeads : displayTails}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      {side === 'heads' ? '阿波罗 · 阳' : '赫拉克勒斯 · 阴'}
                    </span>
                  </div>
                  <span className="text-[11px] tracking-[0.1em] text-stone-500 mt-0.5">
                    {side === 'heads'
                      ? 'ΑΠΟΛΛΩΝ · 光明显化，顺势而行'
                      : 'ΗΡΑΚΛΗΣ · 沉稳蓄力，审慎定夺'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFlip}
                className="text-xs font-serif-cn tracking-[0.25em] text-[#DFC186] hover:text-[#F5E1B8] border border-[#C8A96E]/40 hover:border-[#C8A96E]/80 px-4 py-1.5 transition-colors shrink-0 cursor-pointer"
              >
                再抛
              </button>
            </div>

            {total > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-stone-500 tabular-nums">
                  <span>
                    阿波罗({displayHeads}) {stats.heads} · {headsPct}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setStats({ heads: 0, tails: 0 })}
                    className="inline-flex items-center gap-1 hover:text-stone-300 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    清零
                  </button>
                  <span>
                    {100 - headsPct}% · {stats.tails} 赫拉克勒斯({displayTails})
                  </span>
                </div>
                <div className="h-[2px] w-full bg-stone-800 overflow-hidden flex">
                  <div
                    className="h-full bg-[#C8A96E] transition-all duration-500"
                    style={{ width: `${headsPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="border-t border-stone-800/70 pt-3.5 pb-1 flex flex-col items-center gap-2.5">
            <p className="text-[11px] tracking-[0.12em] text-stone-500">
              金面阿波罗为阳（{displayHeads}） · 银面赫拉克勒斯为阴（{displayTails}）
            </p>
            <button
              type="button"
              onClick={handleFlip}
              disabled={flipping}
              className="w-full py-3 font-serif-cn text-sm tracking-[0.35em] text-[#EFE9DC] border border-[#C8A96E]/45 hover:border-[#C8A96E]/85 bg-[#C8A96E]/[0.06] hover:bg-[#C8A96E]/[0.12] active:scale-[0.99] disabled:opacity-40 transition-all cursor-pointer"
            >
              {flipping ? '抛掷中…' : '抛 硬 币'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
