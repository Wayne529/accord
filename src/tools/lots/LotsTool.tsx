import React, { useState, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { randomInt } from '../../shared/random';
import { playBambooShakeSound, playLotDropSound } from '../../shared/audio';
import { haptics } from '../../shared/haptics';
import { useShake } from '../../shared/useShake';
import type { ToolProps } from '../types';
import { LotsStage3D } from './LotsStage3D';
import { TEMPLE_LOTS, type TempleLot } from './lotsData';

type AspectKey = 'career' | 'wealth' | 'love' | 'decision';

const ASPECT_TABS: Array<{ key: AspectKey; label: string }> = [
  { key: 'decision', label: '抉择' },
  { key: 'career', label: '事业' },
  { key: 'wealth', label: '财运' },
  { key: 'love', label: '感情' },
];

export const LotsTool: React.FC<ToolProps> = ({
  soundEnabled,
  shakeEnabled,
  onRecord,
  onNavigateTool,
}) => {
  const [drawTrigger, setDrawTrigger] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [currentLot, setCurrentLot] = useState<TempleLot | null>(null);
  const [stickText, setStickText] = useState('第一签');
  const [question, setQuestion] = useState('');
  const [activeAspect, setActiveAspect] = useState<AspectKey>('decision');
  const [expanded, setExpanded] = useState(true);

  const pendingLotRef = useRef<TempleLot | null>(null);

  const handleDraw = useCallback(() => {
    if (drawing) return;

    const picked = TEMPLE_LOTS[randomInt(0, TEMPLE_LOTS.length - 1)];
    pendingLotRef.current = picked;
    setStickText(picked.stickLabel);
    setDrawing(true);
    setDrawTrigger((n) => n + 1);
    haptics.light();
    playBambooShakeSound(soundEnabled);
  }, [drawing, soundEnabled]);

  const handleDrop = useCallback(() => {
    playLotDropSound(soundEnabled);
    haptics.medium();
  }, [soundEnabled]);

  const handleSettled = useCallback(() => {
    const lot = pendingLotRef.current;
    if (!lot) {
      setDrawing(false);
      return;
    }

    setCurrentLot(lot);
    setDrawing(false);
    setExpanded(true);
    if (lot.tone === 'positive') {
      haptics.success();
    }

    onRecord({
      toolId: 'lots',
      toolName: '求灵签',
      resultLabel: `${lot.cnNum} · ${lot.title}`,
      resultBadge: lot.grade,
      tone: lot.tone,
      question: question.trim() || undefined,
      detail: lot.meaning,
    });
  }, [question, onRecord]);

  useShake(handleDraw, shakeEnabled);

  const handleVerifyWithJiaobei = () => {
    if (!currentLot || !onNavigateTool) return;
    const q = question.trim();
    const prompt = q
      ? `印证${currentLot.cnNum}「${currentLot.title}」（问：${q}）`
      : `印证${currentLot.cnNum}「${currentLot.title}」是否允签`;
    onNavigateTool('jiaobei', prompt);
  };

  const gradeBadgeStyle = (lot: TempleLot) => {
    if (lot.grade === '上上签') {
      return 'border-[#B64232]/85 text-[#E88172] bg-[#B64232]/15';
    }
    if (lot.grade === '上吉签') {
      return 'border-[#C8A96E]/75 text-[#E5C88F] bg-[#C8A96E]/10';
    }
    if (lot.grade === '中平签') {
      return 'border-amber-700/60 text-amber-200/85 bg-amber-900/15';
    }
    return 'border-stone-500/60 text-stone-300 bg-stone-500/10';
  };

  return (
    <div className="relative flex flex-col flex-1 w-full max-w-md mx-auto">
      {/* 顶部问事输入栏 */}
      <div className="z-10 px-6 pt-1 flex items-center justify-between gap-4">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={36}
          placeholder="诚心默念所求之事…"
          className="flex-1 min-w-0 bg-transparent border-b border-stone-700/60 focus:border-[#C8A96E]/70 pb-1.5 text-sm text-[#EFE9DC] placeholder:text-stone-500 focus:outline-none transition-colors"
        />
        <span className="text-[11px] tracking-[0.14em] text-stone-500 shrink-0">
          三十六灵签
        </span>
      </div>

      {/* 中央全屏沉浸 3D 古寺老竹签筒案台 */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleDraw}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleDraw();
        }}
        className="relative flex-1 min-h-[250px] w-full cursor-pointer select-none"
      >
        <LotsStage3D
          drawTrigger={drawTrigger}
          lotNumberText={stickText}
          onDrop={handleDrop}
          onSettled={handleSettled}
        />

        {drawing && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center">
            <span className="font-serif-cn text-xs tracking-[0.4em] text-[#C8A96E]/85 animate-pulse">
              诚 心 摇 签
            </span>
          </div>
        )}
      </div>

      {/* 底部古典签解区 */}
      <div className="z-10 px-6 pb-3">
        {currentLot && !drawing ? (
          <div className="animate-fade-up border-t border-stone-800/90 pt-3">
            {/* 签号、签名与签等印章 */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`font-serif-cn text-xs font-semibold tracking-[0.18em] px-2 py-0.5 border shrink-0 ${gradeBadgeStyle(
                    currentLot
                  )}`}
                >
                  {currentLot.grade}
                </span>
                <div className="flex items-baseline gap-2 truncate">
                  <span className="font-serif-cn text-base tracking-[0.2em] text-[#F2ECE0]">
                    {currentLot.cnNum}
                  </span>
                  <span className="font-serif-cn text-sm tracking-[0.16em] text-[#C8A96E]">
                    {currentLot.title}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="p-1 text-stone-500 hover:text-stone-300 transition-colors cursor-pointer shrink-0"
                aria-label={expanded ? '收起签解' : '展开签解'}
              >
                {expanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </button>
            </div>

            {expanded && (
              <div className="mt-2.5 space-y-2.5">
                {/* 四句七言古典签诗 */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 py-2 px-3 bg-stone-900/45 border-y border-stone-800/70 font-serif-cn text-[13px] tracking-[0.16em] text-[#EFE9DC] text-center">
                  {currentLot.poem.map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </div>

                {/* 白话释义 */}
                <p className="text-xs text-stone-300 leading-relaxed">
                  {currentLot.meaning}
                </p>

                {/* 分项点拨：抉择 / 事业 / 财运 / 感情 */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-4 text-[11px]">
                    {ASPECT_TABS.map((tab) => {
                      const active = activeAspect === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveAspect(tab.key)}
                          className={`pb-0.5 border-b transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C8A96E] text-[#E5C88F]'
                              : 'border-transparent text-stone-500 hover:text-stone-300'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    {currentLot.aspects[activeAspect]}
                  </p>
                </div>

                {/* 当下行动建议 */}
                <div className="border-l border-[#C8A96E]/45 pl-3 py-0.5">
                  <p className="text-[11px] tracking-[0.14em] text-[#C8A96E] mb-0.5">
                    当下行动建议
                  </p>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    {currentLot.action}
                  </p>
                </div>
              </div>
            )}

            {/* 底部操作：掷圣杯印证此签 + 再求一签 */}
            <div className="mt-3 flex items-center justify-between gap-2">
              {onNavigateTool ? (
                <button
                  type="button"
                  onClick={handleVerifyWithJiaobei}
                  className="inline-flex items-center gap-1 text-[11px] tracking-[0.12em] text-stone-400 hover:text-[#DFC186] transition-colors cursor-pointer"
                >
                  <span>掷圣杯印证此签</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-[11px] text-stone-500">轻触签筒可再求</span>
              )}

              <button
                type="button"
                onClick={handleDraw}
                className="text-xs font-serif-cn tracking-[0.24em] text-[#DFC186] hover:text-[#F5E1B8] border border-[#C8A96E]/40 hover:border-[#C8A96E]/80 px-4 py-1.5 transition-colors cursor-pointer"
              >
                再求一签
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-stone-800/70 pt-3.5 pb-1 flex flex-col items-center gap-2.5">
            <p className="text-xs tracking-[0.16em] text-stone-400">
              {shakeEnabled
                ? '默念所求 · 轻触签筒或晃动手机摇签'
                : '默念所求 · 轻触老竹签筒摇签'}
            </p>
            <button
              type="button"
              onClick={handleDraw}
              disabled={drawing}
              className="w-full py-3 font-serif-cn text-sm tracking-[0.35em] text-[#EFE9DC] border border-[#C8A96E]/45 hover:border-[#C8A96E]/85 bg-[#C8A96E]/[0.06] hover:bg-[#C8A96E]/[0.12] active:scale-[0.99] disabled:opacity-40 transition-all cursor-pointer"
            >
              {drawing ? '摇签中…' : '摇 签 问 事'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
