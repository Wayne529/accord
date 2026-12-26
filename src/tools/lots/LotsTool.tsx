import React, { useState, useCallback, useRef } from 'react';
import { X, ArrowUpRight, ScrollText } from 'lucide-react';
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
  onIsland,
  onNavigateTool,
}) => {
  const [drawTrigger, setDrawTrigger] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'shaking' | 'frozen' | 'revealed'>('idle');
  const [currentLot, setCurrentLot] = useState<TempleLot | null>(null);
  const [stickNumber, setStickNumber] = useState('第一签');
  const [stickGrade, setStickGrade] = useState('上上签');
  const [question, setQuestion] = useState('');
  const [activeAspect, setActiveAspect] = useState<AspectKey>('decision');
  const [modalOpen, setModalOpen] = useState(false);

  const pendingLotRef = useRef<TempleLot | null>(null);

  const handleDraw = useCallback(() => {
    if (phase === 'shaking' || phase === 'frozen') return;

    const picked = TEMPLE_LOTS[randomInt(0, TEMPLE_LOTS.length - 1)];
    pendingLotRef.current = picked;
    setStickNumber(picked.stickLabel);
    setStickGrade(picked.grade);
    setModalOpen(false);
    setPhase('shaking');
    setDrawTrigger((n) => n + 1);
    haptics.light();
    playBambooShakeSound(soundEnabled);
    onIsland?.({ mode: 'loading', shortLabel: '摇签', title: '诚心摇签', tone: 'gold' });
  }, [phase, soundEnabled, onIsland]);

  const handleEject = useCallback(() => {
    setPhase('frozen');
    playLotDropSound(soundEnabled);
    haptics.medium();
    const lot = pendingLotRef.current;
    if (lot) {
      onIsland?.({
        mode: 'result',
        title: `${lot.cnNum} · ${lot.title}`,
        subtitle: lot.grade,
        tone: lot.grade === '上上签' ? 'vermilion' : lot.tone === 'negative' ? 'silver' : 'gold',
        durationMs: 2600,
      });
    }
  }, [soundEnabled, onIsland]);

  const handleSettled = useCallback(() => {
    const lot = pendingLotRef.current;
    if (!lot) {
      setPhase('idle');
      return;
    }

    setCurrentLot(lot);
    setPhase('revealed');
    setModalOpen(true);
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
    setModalOpen(false);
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

  const isBusy = phase === 'shaking' || phase === 'frozen';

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

      {/* 中央全屏沉浸 3D 签筒案台（签筒偏下，上方空间承接倒出定格的灵签） */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleDraw}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleDraw();
        }}
        className="relative flex-1 min-h-[340px] w-full cursor-pointer select-none"
      >
        <LotsStage3D
          drawTrigger={drawTrigger}
          lotNumberText={stickNumber}
          lotGradeText={stickGrade}
          onEject={handleEject}
          onSettled={handleSettled}
        />

        {/* 状态轻提示 */}
        {phase === 'shaking' && (
          <div className="pointer-events-none absolute inset-x-0 top-5 text-center">
            <span className="font-serif-cn text-xs tracking-[0.42em] text-[#C8A96E]/85 animate-pulse">
              诚 心 摇 签
            </span>
          </div>
        )}
        {phase === 'frozen' && (
          <div className="pointer-events-none absolute inset-x-0 top-5 text-center animate-fade-up">
            <span className="font-serif-cn text-xs tracking-[0.38em] text-[#E8CE96]">
              灵 签 已 出
            </span>
          </div>
        )}
      </div>

      {/* 底部极简操作区（定格状态下可随时再打开签解弹窗或再求一签） */}
      <div className="z-10 px-6 pb-3">
        <div className="border-t border-stone-800/70 pt-3.5 pb-1 flex flex-col items-center gap-2.5">
          {currentLot && !isBusy ? (
            <div className="w-full flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex-1 py-3 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.22em] text-[#E8CE96] border border-[#C8A96E]/60 bg-[#C8A96E]/12 hover:bg-[#C8A96E]/20 transition-colors cursor-pointer"
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>查看签解（{currentLot.cnNum}）</span>
              </button>
              <button
                type="button"
                onClick={handleDraw}
                className="px-4 py-3 font-serif-cn text-xs tracking-[0.22em] text-stone-300 hover:text-[#EFE9DC] border border-stone-700 hover:border-stone-500 transition-colors cursor-pointer shrink-0"
              >
                再求一签
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs tracking-[0.16em] text-stone-400">
                {shakeEnabled
                  ? '默念所求 · 轻触签筒或晃动手机摇签'
                  : '默念所求 · 轻触下方老竹签筒摇签'}
              </p>
              <button
                type="button"
                onClick={handleDraw}
                disabled={isBusy}
                className="w-full py-3 font-serif-cn text-sm tracking-[0.35em] text-[#EFE9DC] border border-[#C8A96E]/45 hover:border-[#C8A96E]/85 bg-[#C8A96E]/[0.06] hover:bg-[#C8A96E]/[0.12] active:scale-[0.99] disabled:opacity-40 transition-all cursor-pointer"
              >
                {phase === 'shaking'
                  ? '摇签中…'
                  : phase === 'frozen'
                    ? '灵签定格中…'
                    : '摇 签 问 事'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* 灵签定格后弹出的抽签结果浮层 */}
      {modalOpen && currentLot && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 pb-[max(1.2rem,env(safe-area-inset-bottom))]">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[3px]"
            onClick={() => setModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-md bg-[#151210]/96 border border-[#C8A96E]/40 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-5 space-y-3.5 animate-fade-up">
            {/* 顶部签号、签名与签等印章 */}
            <div className="flex items-start justify-between gap-3 border-b border-stone-800/80 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-serif-cn text-xs font-semibold tracking-[0.18em] px-2 py-0.5 border ${gradeBadgeStyle(
                      currentLot
                    )}`}
                  >
                    {currentLot.grade}
                  </span>
                  <span className="font-serif-cn text-lg tracking-[0.22em] text-[#F4EFE4]">
                    {currentLot.cnNum}
                  </span>
                  <span className="font-serif-cn text-sm tracking-[0.18em] text-[#DFC186]">
                    {currentLot.title}
                  </span>
                </div>
                {question.trim() && (
                  <p className="text-[11px] text-stone-400">
                    所问：{question.trim()}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="收起签解欣赏灵签"
                className="p-1 text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 四句七言古典签诗 */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 py-3 px-4 bg-[#1C1814]/85 border-y border-stone-800/80 font-serif-cn text-sm tracking-[0.18em] text-[#F2ECE0] text-center">
              {currentLot.poem.map((line, i) => (
                <span key={i}>{line}</span>
              ))}
            </div>

            {/* 白话释义 */}
            <p className="text-[13px] text-stone-200 leading-relaxed">
              {currentLot.meaning}
            </p>

            {/* 分项点拨：抉择 / 事业 / 财运 / 感情 */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center gap-5 text-xs border-b border-stone-800/70 pb-1.5">
                {ASPECT_TABS.map((tab) => {
                  const active = activeAspect === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveAspect(tab.key)}
                      className={`transition-colors cursor-pointer ${
                        active
                          ? 'text-[#E8CE96] font-medium'
                          : 'text-stone-500 hover:text-stone-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-stone-300 leading-relaxed pt-0.5">
                {currentLot.aspects[activeAspect]}
              </p>
            </div>

            {/* 当下行动建议 */}
            <div className="border-l-2 border-[#C8A96E]/60 pl-3 py-0.5 bg-[#C8A96E]/[0.04]">
              <p className="text-[11px] tracking-[0.16em] text-[#DFC186] mb-0.5">
                当下行动建议
              </p>
              <p className="text-xs text-stone-300 leading-relaxed">
                {currentLot.action}
              </p>
            </div>

            {/* 底部操作：掷圣杯印证 + 再求一签 */}
            <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between gap-3">
              {onNavigateTool ? (
                <button
                  type="button"
                  onClick={handleVerifyWithJiaobei}
                  className="inline-flex items-center gap-1 text-xs tracking-[0.12em] text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
                >
                  <span>掷圣杯印证此签</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="text-xs text-stone-400 hover:text-stone-200 px-3 py-1.5 border border-stone-800 transition-colors cursor-pointer"
                >
                  看签
                </button>
                <button
                  type="button"
                  onClick={handleDraw}
                  className="text-xs font-serif-cn tracking-[0.22em] text-[#E8CE96] hover:text-[#F8E4BA] border border-[#C8A96E]/55 bg-[#C8A96E]/12 px-4 py-1.5 transition-colors cursor-pointer"
                >
                  再求一签
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
