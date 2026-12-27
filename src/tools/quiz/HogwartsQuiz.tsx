import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Download, Share2, X, ChevronRight } from 'lucide-react';
import {
  getQuestionsByMode,
  calculateSortingResult,
  type HouseId,
  type SortingMode,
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
  const [mode, setMode] = useState<SortingMode>('quick');
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<Partial<Record<HouseId, number>>>>([]);
  const [phase, setPhase] = useState<'select' | 'quiz' | 'ceremony' | 'result'>('select');
  const [result, setResult] = useState<SortingResult | null>(null);

  // 保存海报状态
  const [savingPoster, setSavingPoster] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const questions = getQuestionsByMode(mode);
  const total = questions.length;
  const currentQ = questions[stepIndex];
  const base = import.meta.env.BASE_URL;

  const startQuiz = (selectedMode: SortingMode) => {
    haptics.light();
    setMode(selectedMode);
    setStepIndex(0);
    setAnswers([]);
    setResult(null);
    setPosterUrl(null);
    setPhase('quiz');
  };

  const handleSelectOption = (weights: Partial<Record<HouseId, number>>) => {
    haptics.light();
    const nextAnswers = [...answers, weights];

    if (stepIndex + 1 < total) {
      setAnswers(nextAnswers);
      setStepIndex(stepIndex + 1);
    } else {
      const computed = calculateSortingResult(nextAnswers, mode);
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
      toolName: result.mode === 'full' ? '霍格沃茨分院（进阶28题）' : '霍格沃茨分院（初步10题）',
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
    setPhase('select');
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
          {phase === 'select'
            ? '选择版本'
            : phase === 'result'
              ? mode === 'full'
                ? '进阶 28 题'
                : '初步 10 题'
              : `${stepIndex + 1} / ${total}`}
        </span>
      </div>

      {phase === 'select' && (
        <div className="flex-1 flex flex-col justify-between gap-5 animate-fade-up">
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center pt-2 space-y-2">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <img
                  src={`${base}hogwarts/sorting-hat.png`}
                  alt="霍格沃茨分院帽"
                  className="w-full h-full object-contain select-none drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]"
                />
              </div>
              <h2 className="font-serif-cn text-lg tracking-[0.2em] text-[#F4EFE4]">
                选择你的分院仪式
              </h2>
              <p className="text-xs text-stone-400 leading-relaxed max-w-xs">
                源自 Pottermore（Wizarding World）官方分院题库，支持快速初测与 28 题全量深度分院。
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => startQuiz('quick')}
                className="w-full text-left p-4 border border-stone-800/90 bg-[#141210]/90 hover:border-[#C8A96E]/70 hover:bg-[#C8A96E]/[0.07] active:scale-[0.99] transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-serif-cn text-base font-semibold tracking-[0.16em] text-[#F4EFE4] group-hover:text-[#F8E4BA]">
                        初步分院测试
                      </span>
                      <span className="text-[10px] tracking-[0.12em] px-2 py-0.5 border border-stone-700 text-stone-300">
                        10 题 · 约 1 分钟
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      精选官方 10 道最具区分度的核心情景问答，快速揭晓你的霍格沃茨归属。
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#E8CE96] mt-1 shrink-0" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => startQuiz('full')}
                className="w-full text-left p-4 border border-[#C8A96E]/55 bg-gradient-to-br from-[#241A12]/90 via-[#151210]/95 to-[#0F0D0B] hover:border-[#E4C280] active:scale-[0.99] transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-serif-cn text-base font-semibold tracking-[0.16em] text-[#F8E4BA]">
                        进阶全量分院
                      </span>
                      <span className="text-[10px] tracking-[0.12em] px-2 py-0.5 border border-[#C8A96E]/60 text-[#E8CE96] bg-[#C8A96E]/12">
                        28 题 · 官方完整版
                      </span>
                    </div>
                    <p className="text-xs text-stone-300/85 leading-relaxed">
                      完整收录官方 8 大题池全部 28 道原版题，从直觉、潜意识梦魇到道德抉择，多维度精准测算四院灵魂契合度。
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#DFC186] mt-1 shrink-0" />
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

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
            {/* 居中学院古朴石刻壁画风院徽 */}
            <div className="flex flex-col items-center text-center pt-1">
              <div className="relative w-40 h-48 flex items-center justify-center p-1 border border-[#C8A96E]/50 bg-[#1A130E] shadow-[0_14px_38px_rgba(0,0,0,0.72)]">
                <img
                  src={`${base}hogwarts/${result.winner.id}.jpg`}
                  alt={`${result.winner.name}院徽`}
                  className="w-full h-full object-cover select-none"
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
              {result.mode === 'quick' && (
                <button
                  type="button"
                  onClick={() => startQuiz('full')}
                  className="px-3.5 py-2.5 text-xs font-serif-cn tracking-[0.14em] text-[#E8CE96] border border-[#C8A96E]/45 hover:border-[#C8A96E]/80 transition-colors cursor-pointer"
                >
                  测 28 题进阶版
                </button>
              )}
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
