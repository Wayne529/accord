import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Download, Share2, X } from 'lucide-react';
import {
  HOGWARTS_QUESTIONS,
  calculateSortingResult,
  type HouseId,
  type SortingResult,
} from './hogwartsData';
import { SortingHatEffect } from './SortingHatEffect';
import { generateHogwartsPoster } from './hogwartsPoster';
import { haptics } from '../../shared/haptics';
import type { ToolProps } from '../types';

interface HogwartsQuizProps extends ToolProps {
  onBack: () => void;
}

export const HogwartsQuiz: React.FC<HogwartsQuizProps> = ({
  soundEnabled,
  onRecord,
  onIsland,
  onBack,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<Partial<Record<HouseId, number>>>>([]);
  const [phase, setPhase] = useState<'quiz' | 'ceremony' | 'result'>('quiz');
  const [result, setResult] = useState<SortingResult | null>(null);

  // 保存海报状态
  const [savingPoster, setSavingPoster] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const total = HOGWARTS_QUESTIONS.length;
  const currentQ = HOGWARTS_QUESTIONS[stepIndex];
  const base = import.meta.env.BASE_URL;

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
      onIsland?.({ mode: 'loading', shortLabel: '分院', title: '分院帽思考中', tone: 'gold' });
    }
  };

  const handleCeremonyDone = () => {
    if (!result) return;
    setPhase('result');

    onIsland?.({
      mode: 'result',
      title: result.winner.name,
      subtitle: `${result.percentages[0].percent}% 契合`,
      tone: result.winner.id === 'gryffindor' ? 'vermilion' : 'gold',
      durationMs: 2600,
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
    setPosterUrl(null);
    setPhase('quiz');
  };

  const handleCreatePoster = async () => {
    if (!result || savingPoster) return;
    setSavingPoster(true);
    try {
      const dataUrl = await generateHogwartsPoster(result);
      setPosterUrl(dataUrl);
    } finally {
      setSavingPoster(false);
    }
  };

  const handleDownloadOrSharePoster = async () => {
    if (!posterUrl || !result) return;
    const filename = `accord-hogwarts-${result.winner.id}.png`;

    // 优先尝试移动端原生分享（iOS Safari / PWA 可直接点「存储图像」进相册）
    try {
      const resp = await fetch(posterUrl);
      const blob = await resp.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `霍格沃茨分院结果 · ${result.winner.name}`,
        });
        return;
      }
    } catch {
      // 用户取消或不支持文件分享，降级直接下载
    }

    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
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
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-5 pt-1 pb-5 gap-4">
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
          {/* 学院录取荣誉卡（含 3D 金属学院盾牌 Logo） */}
          <div
            className="relative overflow-hidden border p-5 space-y-4"
            style={{
              borderColor: `${result.winner.secondaryColor}66`,
              background: `linear-gradient(160deg, ${result.winner.primaryColor}48 0%, #141210 62%, #0C0B0A 100%)`,
            }}
          >
            {/* 居中学院 3D 金属盾牌院徽 Logo */}
            <div className="flex flex-col items-center text-center pt-1">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <div
                  className="pointer-events-none absolute inset-2 rounded-full blur-xl opacity-55"
                  style={{ backgroundColor: result.winner.primaryColor }}
                />
                <img
                  src={`${base}hogwarts/${result.winner.id}.jpg`}
                  alt={`${result.winner.name}院徽`}
                  className="relative z-10 w-full h-full object-contain select-none"
                  style={{
                    mixBlendMode: 'lighten',
                    WebkitMaskImage:
                      'radial-gradient(circle at 50% 50%, black 64%, transparent 96%)',
                    maskImage:
                      'radial-gradient(circle at 50% 50%, black 64%, transparent 96%)',
                  }}
                />
              </div>

              <p
                className="text-[10px] tracking-[0.36em] uppercase font-semibold mt-1"
                style={{ color: result.winner.secondaryColor }}
              >
                {result.winner.enName}
              </p>
              <div className="flex items-center justify-center gap-2.5 mt-1">
                <h2 className="font-serif-cn text-3xl font-bold tracking-[0.22em] text-[#FBF5E8]">
                  {result.winner.name}
                </h2>
                <span
                  className="inline-flex items-center gap-0.5 text-[11px] px-2 py-0.5 border"
                  style={{
                    borderColor: `${result.winner.secondaryColor}70`,
                    color: result.winner.secondaryColor,
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  {result.percentages[0].percent}%
                </span>
              </div>
              <p className="text-[11px] text-stone-400 mt-1">
                象征：{result.winner.animal} · 元素：{result.winner.element} · {result.winner.founder}
              </p>
            </div>

            <p
              className="font-serif-cn text-xs tracking-[0.12em] text-[#E8CE96]/95 border-l-2 pl-3 py-0.5"
              style={{ borderColor: result.winner.secondaryColor }}
            >
              「{result.winner.motto}」
            </p>

            <p className="text-xs text-stone-200 leading-relaxed">
              {result.winner.description}
            </p>

            {/* 学院特质 */}
            <div className="flex flex-wrap gap-1.5">
              {result.winner.traits.map((t) => (
                <span
                  key={t}
                  className="text-[11px] px-2.5 py-0.5 border border-stone-700/80 bg-black/25 text-stone-200"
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

          {/* 底部操作：保存结果图片 + 重看特效 + 重测 */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleCreatePoster}
              disabled={savingPoster}
              className="w-full py-3 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.24em] text-[#F4EFE4] border border-[#C8A96E]/70 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>{savingPoster ? '正在生成录取书海报…' : '保存分院结果图片'}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('ceremony')}
                className="flex-1 py-2.5 text-xs font-serif-cn tracking-[0.18em] text-[#DFC186] border border-stone-800 hover:border-[#C8A96E]/50 transition-colors cursor-pointer"
              >
                重看分院帽特效
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs text-stone-300 hover:text-white border border-stone-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重测
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 高清结果海报预览与保存弹窗（完美兼容 iPhone 长按存相册 + 原生分享 + 下载） */}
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
                aria-label="关闭海报预览"
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full max-h-[68dvh] overflow-hidden border border-[#C8A96E]/40 shadow-2xl bg-[#090807] flex items-center justify-center">
              <img
                src={posterUrl}
                alt="霍格沃茨分院录取书海报"
                className="w-full h-auto max-h-[68dvh] object-contain select-auto"
                style={{ WebkitTouchCallout: 'default' }}
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadOrSharePoster}
              className="w-full py-2.5 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.22em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>保存 / 分享高清原图</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
