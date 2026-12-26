import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import {
  HOGWARTS_QUESTIONS,
  calculateSortingResult,
  type HouseId,
  type SortingResult,
} from './hogwartsData';
import { SortingHatEffect } from './SortingHatEffect';
import { haptics } from '../../shared/haptics';
import type { ToolProps } from '../types';

interface HogwartsQuizProps extends ToolProps {
  onBack: () => void;
}

export const HogwartsQuiz: React.FC<HogwartsQuizProps> = ({
  soundEnabled,
  onRecord,
  onPill,
  onBack,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<Partial<Record<HouseId, number>>>>([]);
  const [phase, setPhase] = useState<'quiz' | 'ceremony' | 'result'>('quiz');
  const [result, setResult] = useState<SortingResult | null>(null);

  const total = HOGWARTS_QUESTIONS.length;
  const currentQ = HOGWARTS_QUESTIONS[stepIndex];

  const handleSelectOption = (weights: Partial<Record<HouseId, number>>) => {
    haptics.light();
    const nextAnswers = [...answers, weights];

    if (stepIndex + 1 < total) {
      setAnswers(nextAnswers);
      setStepIndex(stepIndex + 1);
    } else {
      const computed = calculateSortingResult(nextAnswers);
      setAnswers(nextAnswers);
      setResult(computed);
      setPhase('ceremony');
      onPill?.({
        mode: 'loading',
        title: '分院帽思考中',
        subtitle: '聆听内心的回响',
        tone: 'gold',
      });
    }
  };

  const handleCeremonyDone = () => {
    if (!result) return;
    setPhase('result');

    onPill?.({
      mode: 'result',
      title: result.winner.name,
      subtitle: `${result.winner.enName} · ${result.percentages[0].percent}% 契合`,
      tone: result.winner.id === 'gryffindor' ? 'vermilion' : 'gold',
      durationMs: 2800,
    });

    onRecord({
      toolId: 'quiz',
      toolName: '霍格沃茨分院',
      resultLabel: result.winner.name,
      resultBadge: `${result.percentages[0].percent}%`,
      tone: 'positive',
      detail: result.winner.motto,
    });
  };

  const handleRestart = () => {
    setStepIndex(0);
    setAnswers([]);
    setResult(null);
    setPhase('quiz');
  };

  if (phase === 'ceremony' && result) {
    return (
      <SortingHatEffect
        result={result}
        soundEnabled={soundEnabled}
        onComplete={handleCeremonyDone}
      />
    );
  }

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-5 pt-1 pb-4 gap-4 overflow-y-auto">
      {/* 顶部返回与进度 */}
      <div className="flex items-center justify-between border-b border-stone-800/80 pb-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>趣测列表</span>
        </button>

        <span className="font-serif-cn text-xs tracking-[0.2em] text-[#DFC186]">
          霍格沃茨分院仪式
        </span>

        <span className="text-[11px] text-stone-500 tabular-nums">
          {phase === 'result' ? '已分院' : `${stepIndex + 1} / ${total}`}
        </span>
      </div>

      {phase === 'quiz' && currentQ && (
        <div key={currentQ.id} className="flex-1 flex flex-col justify-between gap-6 animate-fade-up">
          {/* 细金进度条 */}
          <div className="space-y-4">
            <div className="h-[2px] w-full bg-stone-800/90 overflow-hidden">
              <div
                className="h-full bg-[#C8A96E] transition-all duration-500"
                style={{ width: `${((stepIndex + 1) / total) * 100}%` }}
              />
            </div>

            <div className="pt-2 space-y-2.5">
              <p className="text-[11px] tracking-[0.22em] text-[#C8A96E]/80">
                {currentQ.category}
              </p>
              <h2 className="font-serif-cn text-xl font-medium leading-relaxed tracking-[0.08em] text-[#F4EFE4]">
                {currentQ.question}
              </h2>
            </div>

            {/* 选项列表 */}
            <div className="pt-2 space-y-2.5">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(opt.weights)}
                  className="w-full text-left px-4 py-3.5 border border-stone-800/90 bg-[#141210]/85 hover:border-[#C8A96E]/65 hover:bg-[#C8A96E]/[0.08] active:scale-[0.99] transition-all cursor-pointer group"
                >
                  <div className="flex items-start gap-3">
                    <span className="font-serif-cn text-xs text-[#C8A96E]/75 group-hover:text-[#E8CE96] mt-0.5 shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="text-[13.5px] leading-relaxed text-stone-200 group-hover:text-[#F6F0E4]">
                      {opt.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {stepIndex > 0 && (
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => {
                  setStepIndex((i) => Math.max(0, i - 1));
                  setAnswers((prev) => prev.slice(0, -1));
                }}
                className="text-xs text-stone-500 hover:text-stone-300 transition-colors cursor-pointer"
              >
                ← 返回上一题
              </button>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && result && (
        <div className="space-y-4 animate-fade-up pb-2">
          {/* 学院录取荣誉卡 */}
          <div
            className="relative overflow-hidden border p-5 space-y-3"
            style={{
              borderColor: `${result.winner.secondaryColor}66`,
              background: `linear-gradient(155deg, ${result.winner.primaryColor}42 0%, #141210 68%, #0E0C0A 100%)`,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className="text-[10px] tracking-[0.34em] uppercase font-medium"
                  style={{ color: result.winner.secondaryColor }}
                >
                  {result.winner.enName}
                </p>
                <h2 className="font-serif-cn text-3xl font-bold tracking-[0.22em] text-[#FBF5E8] mt-1">
                  {result.winner.name}
                </h2>
                <p className="text-[11px] text-stone-400 mt-1">
                  象征：{result.winner.animal} · 元素：{result.winner.element} · 创始人：{result.winner.founder}
                </p>
              </div>
              <span
                className="shrink-0 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 border"
                style={{
                  borderColor: `${result.winner.secondaryColor}70`,
                  color: result.winner.secondaryColor,
                }}
              >
                <Sparkles className="w-3 h-3" />
                {result.percentages[0].percent}%
              </span>
            </div>

            <p className="font-serif-cn text-xs tracking-[0.12em] text-[#E8CE96]/90 border-l-2 pl-3 py-0.5" style={{ borderColor: result.winner.secondaryColor }}>
              「{result.winner.motto}」
            </p>

            <p className="text-xs text-stone-200 leading-relaxed">
              {result.winner.description}
            </p>

            {/* 学院特质 */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {result.winner.traits.map((t) => (
                <span
                  key={t}
                  className="text-[11px] px-2 py-0.5 border border-stone-700/80 bg-black/25 text-stone-200"
                >
                  {t}
                </span>
              ))}
            </div>

            {result.isHatstall && (
              <p className="text-[11px] text-amber-200/85 bg-black/30 px-3 py-2 border border-amber-500/25">
                触发「分院帽犹豫（Hatstall）」：你与<strong>{result.runnerUp.name}</strong>同样极为契合，兼具两院气质。
              </p>
            )}
          </div>

          {/* 四学院灵魂契合度 */}
          <div className="border border-stone-800/85 bg-[#13110F]/90 p-4 space-y-2.5">
            <h3 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
              四学院灵魂契合度
            </h3>
            <div className="space-y-2">
              {result.percentages.map(({ house, percent }) => (
                <div key={house.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-serif-cn tracking-[0.14em] text-stone-200">
                      {house.name}
                    </span>
                    <span className="text-[11px] text-stone-400 tabular-nums">{percent}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-stone-800/90 overflow-hidden">
                    <div
                      className="h-full transition-all duration-700"
                      style={{
                        width: `${percent}%`,
                        backgroundColor:
                          house.id === result.winner.id
                            ? house.secondaryColor
                            : `${house.primaryColor}BB`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 代表人物 */}
          <div className="border-t border-stone-800/80 pt-3 space-y-1">
            <p className="text-[11px] tracking-[0.14em] text-stone-500">同院传奇人物</p>
            <p className="text-xs text-stone-300 leading-relaxed">
              {result.winner.famousMembers}
            </p>
          </div>

          {/* 底部按钮 */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setPhase('ceremony')}
              className="flex-1 py-2.5 text-xs font-serif-cn tracking-[0.18em] text-[#DFC186] border border-[#C8A96E]/50 bg-[#C8A96E]/10 hover:bg-[#C8A96E]/18 transition-colors cursor-pointer"
            >
              重看分院帽特效
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs text-stone-300 hover:text-white border border-stone-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重测
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
