import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import {
  getMbtiQuestions,
  calculateMbtiResult,
  buildDeepMbtiReport,
  type MbtiMode,
  type MbtiResult,
} from './mbtiData';
import { MbtiIllustration } from './MbtiIllustration';
import { generateMbtiPoster } from './mbtiPoster';
import { haptics } from '../../shared/haptics';
import type { ToolProps } from '../types';

interface MbtiQuizProps extends ToolProps {
  onBack: () => void;
}

const LIKERT_SCALE: Array<{
  value: number;
  size: string;
  tone: string;
  activeTone: string;
  dotColor: string;
  label: string;
}> = [
  {
    value: 3,
    size: 'w-11 h-11',
    tone: 'border-emerald-400/75 hover:bg-emerald-400/20',
    activeTone: 'border-emerald-300 bg-emerald-400/30 ring-2 ring-emerald-300/45 scale-105',
    dotColor: 'bg-emerald-200',
    label: '非常同意',
  },
  {
    value: 2,
    size: 'w-9 h-9',
    tone: 'border-emerald-400/55 hover:bg-emerald-400/15',
    activeTone: 'border-emerald-300 bg-emerald-400/28 ring-2 ring-emerald-300/40 scale-105',
    dotColor: 'bg-emerald-200',
    label: '同意',
  },
  {
    value: 1,
    size: 'w-7 h-7',
    tone: 'border-emerald-400/35 hover:bg-emerald-400/12',
    activeTone: 'border-emerald-300 bg-emerald-400/25 ring-2 ring-emerald-300/35 scale-105',
    dotColor: 'bg-emerald-200',
    label: '略同意',
  },
  {
    value: 0,
    size: 'w-6 h-6',
    tone: 'border-stone-600 hover:bg-stone-600/25',
    activeTone: 'border-[#DFC186] bg-[#C8A96E]/30 ring-2 ring-[#C8A96E]/40 scale-110',
    dotColor: 'bg-[#F5E1B8]',
    label: '中立',
  },
  {
    value: -1,
    size: 'w-7 h-7',
    tone: 'border-purple-400/35 hover:bg-purple-400/12',
    activeTone: 'border-purple-300 bg-purple-400/25 ring-2 ring-purple-300/35 scale-105',
    dotColor: 'bg-purple-200',
    label: '略反对',
  },
  {
    value: -2,
    size: 'w-9 h-9',
    tone: 'border-purple-400/55 hover:bg-purple-400/15',
    activeTone: 'border-purple-300 bg-purple-400/28 ring-2 ring-purple-300/40 scale-105',
    dotColor: 'bg-purple-200',
    label: '反对',
  },
  {
    value: -3,
    size: 'w-11 h-11',
    tone: 'border-purple-400/75 hover:bg-purple-400/20',
    activeTone: 'border-purple-300 bg-purple-400/30 ring-2 ring-purple-300/45 scale-105',
    dotColor: 'bg-purple-200',
    label: '非常反对',
  },
];

type ResultTab = 'overview' | 'cognitive' | 'career' | 'love';

export const MbtiQuiz: React.FC<MbtiQuizProps> = ({ onRecord, onBack }) => {
  const [mode, setMode] = useState<MbtiMode>('quick');
  const [phase, setPhase] = useState<'select' | 'quiz' | 'result'>('select');
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<MbtiResult | null>(null);
  const [resultTab, setResultTab] = useState<ResultTab>('overview');

  const [savingPoster, setSavingPoster] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const questions = getMbtiQuestions(mode);
  const total = questions.length;
  const currentQ = questions[stepIndex];

  const startTest = (selectedMode: MbtiMode) => {
    haptics.light();
    setMode(selectedMode);
    setStepIndex(0);
    setAnswers([]);
    setResult(null);
    setPosterUrl(null);
    setResultTab('overview');
    setPhase('quiz');
  };

  const handleAnswer = (val: number) => {
    haptics.light();
    const next = [...answers];
    next[stepIndex] = val;
    if (stepIndex + 1 < total) {
      setAnswers(next);
      setStepIndex(stepIndex + 1);
    } else {
      const computed = calculateMbtiResult(questions, next, mode);
      setAnswers(next);
      setResult(computed);
      setPhase('result');
      haptics.success();

      onRecord({
        toolId: 'quiz',
        toolName: mode === 'standard' ? 'MBTI 深度测试(40题)' : 'MBTI 精测(20题)',
        resultLabel: `${computed.fullCode} · ${computed.profile.cnName}`,
        resultBadge: computed.profile.group.split(' · ')[0],
        tone: 'positive',
        detail: computed.profile.tagline,
      });
    }
  };

  const currentSavedAnswer = answers[stepIndex];
  const currentSavedOption =
    currentSavedAnswer !== undefined
      ? LIKERT_SCALE.find((item) => item.value === currentSavedAnswer)
      : undefined;

  const handleCreatePoster = async () => {
    if (!result || savingPoster) return;
    setSavingPoster(true);
    try {
      const url = await generateMbtiPoster(result);
      setPosterUrl(url);
    } finally {
      setSavingPoster(false);
    }
  };

  const handleShareOrDownload = async () => {
    if (!posterUrl || !result) return;
    const filename = `accord-mbti-${result.fullCode.toLowerCase()}.png`;
    try {
      const resp = await fetch(posterUrl);
      const blob = await resp.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `MBTI 人格简图 · ${result.fullCode} ${result.profile.cnName}`,
        });
        return;
      }
    } catch {
      // fallback download
    }
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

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
          MBTI 十六型人格
        </span>

        <span className="text-[11px] text-stone-500 tabular-nums">
          {phase === 'select'
            ? '选择版本'
            : phase === 'result'
              ? result?.fullCode
              : `${stepIndex + 1} / ${total}`}
        </span>
      </div>

      {/* 阶段 1：选择精测 20 题 / 标准深度 40 题 */}
      {phase === 'select' && (
        <div className="flex-1 flex flex-col gap-5 animate-fade-up pt-2">
          <div className="text-center space-y-2">
            <p className="text-[10px] tracking-[0.34em] text-[#C8A96E]/80 uppercase">
              16 PERSONALITIES · COGNITIVE PROFILE
            </p>
            <h2 className="font-serif-cn text-xl tracking-[0.18em] text-[#F4EFE4]">
              探索你的人格底层代码
            </h2>
            <p className="text-xs text-stone-400 leading-relaxed max-w-xs mx-auto">
              采用 7 级双向梯度量表，从五维光谱、荣格八维认知功能栈、压力机制、事业赛道与亲密关系输出完整深度分析报告，并支持一键生成高级黑金人格简图。
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => startTest('quick')}
              className="w-full text-left p-4 border border-stone-800/90 bg-[#141210]/90 hover:border-[#C8A96E]/70 hover:bg-[#C8A96E]/[0.07] active:scale-[0.99] transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-serif-cn text-base font-semibold tracking-[0.14em] text-[#F4EFE4] group-hover:text-[#F8E4BA]">
                      快速精测版
                    </span>
                    <span className="text-[10px] px-2 py-0.5 border border-stone-700 text-stone-300">
                      20 题 · 约 2 分钟
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    覆盖 E/I、S/N、T/F、J/P 与 A/T 五大核心维度，快速定位你的 16 型人格与荣格功能栈。
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#E8CE96] mt-1 shrink-0" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => startTest('standard')}
              className="w-full text-left p-4 border border-[#C8A96E]/55 bg-gradient-to-br from-[#211A13]/90 via-[#151210]/95 to-[#0F0D0B] hover:border-[#E4C280] active:scale-[0.99] transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-serif-cn text-base font-semibold tracking-[0.14em] text-[#F8E4BA]">
                      标准深度版
                    </span>
                    <span className="text-[10px] px-2 py-0.5 border border-[#C8A96E]/60 text-[#E8CE96] bg-[#C8A96E]/12">
                      40 题 · 深度完整版
                    </span>
                  </div>
                  <p className="text-xs text-stone-300/85 leading-relaxed">
                    每维度 8 题交叉校验，更精准区分边缘倾向与 -A 坚决型 / -T 敏感型底色，生成高置信度分析报告。
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#DFC186] mt-1 shrink-0" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* 阶段 2：7 级李克特量表答题 */}
      {phase === 'quiz' && currentQ && (
        <div key={currentQ.id} className="flex-1 flex flex-col justify-between gap-6 animate-fade-up">
          <div className="space-y-5">
            <div className="h-[2px] w-full bg-stone-800/90 overflow-hidden">
              <div
                className="h-full bg-[#C8A96E] transition-all duration-300"
                style={{ width: `${((stepIndex + 1) / total) * 100}%` }}
              />
            </div>

            <div className="pt-4 space-y-3 min-h-[120px]">
              <p className="text-[11px] tracking-[0.22em] text-[#C8A96E]/80">
                维度 · {currentQ.category}
              </p>
              <h2 className="font-serif-cn text-lg sm:text-xl font-medium leading-relaxed tracking-[0.06em] text-[#F4EFE4]">
                {currentQ.text}
              </h2>
            </div>

            {/* 7 级圆环量表（官网经典同意 <-> 反对梯度，返回上一题时高亮回显已选项） */}
            <div className="pt-4 space-y-3.5">
              <div className="flex items-center justify-between gap-1.5 px-1">
                {LIKERT_SCALE.map((item) => {
                  const isSelected = currentSavedAnswer === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleAnswer(item.value)}
                      aria-label={item.label}
                      aria-pressed={isSelected}
                      title={item.label}
                      className={`${item.size} rounded-full border-2 ${
                        isSelected ? item.activeTone : item.tone
                      } flex items-center justify-center active:scale-90 transition-all cursor-pointer`}
                    >
                      <span
                        className={
                          isSelected
                            ? `w-2.5 h-2.5 rounded-full ${item.dotColor} shadow-sm`
                            : 'w-1.5 h-1.5 rounded-full bg-current opacity-25'
                        }
                      />
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-emerald-300/90 tracking-[0.12em]">非常同意</span>
                <span className="text-stone-500 text-[11px]">中立</span>
                <span className="text-purple-300/90 tracking-[0.12em]">非常反对</span>
              </div>

              {currentSavedOption && (
                <div className="pt-1 text-center">
                  <span className="inline-block text-[11px] tracking-[0.14em] px-2.5 py-0.5 border border-[#C8A96E]/40 bg-[#C8A96E]/10 text-[#E8CE96]">
                    已选：{currentSavedOption.label}（可直接改选）
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between min-h-[24px]">
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="text-xs text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
              >
                ← 返回上一题
              </button>
            ) : (
              <span />
            )}

            {currentSavedOption && stepIndex + 1 < total && (
              <button
                type="button"
                onClick={() => {
                  haptics.light();
                  setStepIndex((i) => i + 1);
                }}
                className="text-xs text-[#DFC186] hover:text-[#F5E1B8] transition-colors cursor-pointer"
              >
                保留并下一题 →
              </button>
            )}
          </div>
        </div>
      )}

      {/* 阶段 3：人格专属插画 + 深度心理报告 + 一键生成高级黑金简图 */}
      {phase === 'result' && result && (() => {
        const deep = buildDeepMbtiReport(result);
        return (
        <div className="space-y-4 animate-fade-up pb-2">
          {/* 顶部身份大卡（含 16 型专属黑金蚀刻人格插画） */}
          <div
            className="relative overflow-hidden border p-5 space-y-3.5"
            style={{
              borderColor: `${result.profile.accent}66`,
              background: `linear-gradient(155deg, ${result.profile.accentSoft} 0%, #141210 62%, #0C0B0A 100%)`,
            }}
          >
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div
                  className="pointer-events-none absolute inset-3 rounded-full blur-2xl opacity-45"
                  style={{ backgroundColor: result.profile.accent }}
                />
                <MbtiIllustration
                  code={result.code}
                  accent={result.profile.accent}
                  className="relative z-10 w-32 h-32 drop-shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
                />
              </div>

              <p
                className="text-[10px] tracking-[0.28em] uppercase font-semibold"
                style={{ color: result.profile.accent }}
              >
                {result.profile.group} · 人群占比 {result.profile.rarity}
              </p>

              <div className="flex items-baseline justify-center gap-2.5">
                <h2 className="font-serif-cn text-3xl font-bold tracking-[0.14em] text-[#FBF5E8]">
                  {result.fullCode}
                </h2>
                <span className="font-serif-cn text-lg text-[#E8CE96] tracking-[0.16em]">
                  {result.profile.cnName}
                </span>
              </div>

              <p className="text-[11px] text-stone-400">
                {result.identity === 'A'
                  ? 'A · 坚决稳态型（抗压从容、内在笃定）'
                  : 'T · 敏锐精进型（自我审视、追求极致）'}
              </p>
            </div>

            <p
              className="font-serif-cn text-xs tracking-[0.1em] text-[#E8CE96] border-l-2 pl-3 py-0.5"
              style={{ borderColor: result.profile.accent }}
            >
              「{result.profile.tagline}」
            </p>
            <p className="text-xs text-stone-200 leading-relaxed">{result.profile.summary}</p>
          </div>

          {/* 深度分析 4 子页签 */}
          <div className="flex items-center justify-between border-b border-stone-800/80 pb-2 text-xs">
            {(
              [
                { key: 'overview', label: '光谱与底色' },
                { key: 'cognitive', label: '荣格八维' },
                { key: 'career', label: '事业与财富' },
                { key: 'love', label: '感情与压力' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setResultTab(t.key)}
                className={`pb-1 border-b transition-colors cursor-pointer ${
                  resultTab === t.key
                    ? 'border-[#C8A96E] text-[#E8CE96] font-medium'
                    : 'border-transparent text-stone-500 hover:text-stone-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* 子页签 1：五维光谱 + A/T 身份底色 + 核心优势 */}
          {resultTab === 'overview' && (
            <div className="space-y-4">
              <div className="border border-stone-800/85 bg-[#12100E]/90 p-4 space-y-3">
                {result.axes.map((ax) => {
                  const isLeft = ax.winner === 'left';
                  return (
                    <div key={ax.axis} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={isLeft ? 'text-[#F4EFE4] font-medium' : 'text-stone-500'}>
                          {ax.leftCode} {ax.leftLabel} {ax.leftPercent}%
                        </span>
                        <span className={!isLeft ? 'text-[#F4EFE4] font-medium' : 'text-stone-500'}>
                          {ax.rightPercent}% {ax.rightLabel} {ax.rightCode}
                        </span>
                      </div>
                      <div className="relative h-1.5 w-full bg-stone-800 overflow-hidden">
                        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-stone-600/80 z-10" />
                        <div
                          className="h-full transition-all duration-700"
                          style={{
                            width: `${isLeft ? ax.leftPercent : ax.rightPercent}%`,
                            marginLeft: isLeft ? '0%' : `${100 - ax.rightPercent}%`,
                            backgroundColor: result.profile.accent,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                  -{result.identity} 身份底色深度解读
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">{deep.identityAnalysis}</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                  核心天赋优势
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {result.profile.strengths.map((s) => (
                    <div
                      key={s}
                      className="px-3 py-2 text-xs text-stone-200 border border-stone-800/85 bg-[#13110F]"
                    >
                      ✦ {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 子页签 2：荣格八维认知功能深度解读 + 潜在盲区 */}
          {resultTab === 'cognitive' && (
            <div className="space-y-3.5">
              <div className="space-y-2.5">
                {deep.cognitiveDetails.map((fn, idx) => (
                  <div
                    key={fn.code}
                    className={`p-3.5 border space-y-1.5 ${
                      idx === 0
                        ? 'border-[#C8A96E]/65 bg-[#C8A96E]/10'
                        : 'border-stone-800/85 bg-[#13110F]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="font-serif-cn text-base font-bold text-[#F4EFE4]">
                          {fn.code}
                        </span>
                        <span className="text-xs text-[#DFC186]">{fn.name}</span>
                      </div>
                      <span className="text-[10.5px] text-stone-400">{fn.role}</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">{fn.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-2">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-amber-300/90">
                  潜在盲区与内耗预警
                </h4>
                {result.profile.blindspots.map((b, i) => (
                  <p key={i} className="text-xs text-stone-300 leading-relaxed">
                    · {b}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* 子页签 3：天命赛道 + 职场雷区 + 财富观 */}
          {resultTab === 'career' && (
            <div className="space-y-3.5">
              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-2">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                  天命赛道与事业风格
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">{result.profile.career}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {deep.workRoles.map((role) => (
                    <span
                      key={role}
                      className="text-[11px] px-2.5 py-0.5 border border-[#C8A96E]/40 text-[#E8CE96] bg-[#C8A96E]/8"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                  财富积累与变现模式
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">{deep.wealthStyle}</p>
              </div>

              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-amber-300/90">
                  职场环境避坑提醒
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">{deep.workAvoid}</p>
              </div>

              <div className="border-t border-stone-800/80 pt-3 space-y-1">
                <p className="text-[11px] tracking-[0.14em] text-stone-500">同频传奇人物</p>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {result.profile.famousFigures}
                </p>
              </div>
            </div>
          )}

          {/* 子页签 4：亲密关系 + 沟通心法 + 压力与充能 */}
          {resultTab === 'love' && (
            <div className="space-y-3.5">
              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                    亲密关系与灵魂拍档
                  </h4>
                  <span className="text-[11px] text-[#DFC186]">
                    最佳契合：{result.profile.bestMatches.join(' / ')}
                  </span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{deep.loveStyle}</p>
              </div>

              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-amber-300/90">
                  恋爱雷区与沟通心法
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">· 易踩雷区：{deep.lovePitfall}</p>
                <p className="text-xs text-stone-200 leading-relaxed">· 沟通破局：{deep.communicationKey}</p>
              </div>

              <div className="border border-stone-800/85 bg-[#13110F] p-3.5 space-y-1.5">
                <h4 className="font-serif-cn text-xs tracking-[0.16em] text-[#E8CE96]">
                  高压反应与能量恢复指南
                </h4>
                <p className="text-xs text-stone-300 leading-relaxed">· 压力表现：{deep.stressPattern}</p>
                <p className="text-xs text-stone-200 leading-relaxed">· 最佳回血：{deep.rechargeWay}</p>
              </div>

              <div className="border-l-2 border-[#C8A96E]/60 pl-3 py-0.5 space-y-1">
                <p className="text-[11px] tracking-[0.14em] text-[#DFC186]">高阶成长箴言</p>
                <p className="text-xs text-stone-200 leading-relaxed">
                  {result.profile.growthAdvice}
                </p>
              </div>
            </div>
          )}

          {/* 底部主按钮：保存高级简图 + 切换版本/重测 */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleCreatePoster}
              disabled={savingPoster}
              className="w-full py-3 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.24em] text-[#F4EFE4] border border-[#C8A96E]/70 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>{savingPoster ? '正在绘制高级人格简图…' : '保存高级人格简图'}</span>
            </button>

            <div className="flex items-center gap-2.5">
              {result.mode === 'quick' && (
                <button
                  type="button"
                  onClick={() => startTest('standard')}
                  className="flex-1 py-2.5 text-xs font-serif-cn tracking-[0.16em] text-[#E8CE96] border border-[#C8A96E]/45 hover:border-[#C8A96E]/80 transition-colors cursor-pointer"
                >
                  挑战 40 题深度版
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase('select')}
                className={`${
                  result.mode === 'quick' ? 'px-5' : 'w-full'
                } inline-flex items-center justify-center gap-1.5 py-2.5 text-xs text-stone-300 hover:text-white border border-stone-800 transition-colors cursor-pointer`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重新测试
              </button>
            </div>
          </div>
        </div>
        );
      })()}

      {/* 高清黑金简图预览与保存弹窗 */}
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
                aria-label="关闭简图预览"
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full max-h-[68dvh] overflow-hidden border border-[#C8A96E]/40 shadow-2xl bg-[#090807] flex items-center justify-center">
              <img
                src={posterUrl}
                alt="MBTI 高级人格简图"
                className="w-full h-auto max-h-[68dvh] object-contain select-auto"
                style={{ WebkitTouchCallout: 'default' }}
              />
            </div>

            <button
              type="button"
              onClick={handleShareOrDownload}
              className="w-full py-2.5 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.22em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>保存 / 分享高清简图</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
