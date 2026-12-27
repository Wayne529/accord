import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  BookOpen,
  RotateCcw,
  Copy,
  Check,
  Download,
  Share2,
  X,
  Sparkles,
} from 'lucide-react';
import type { ToolProps } from '../types';
import {
  BOOK_ANSWERS,
  QUICK_ANSWER_QUESTIONS,
  type BookAnswer,
} from './answersData';
import { generateAnswersPoster } from './answersPoster';
import { haptics } from '../../shared/haptics';
import {
  playBookFlipTickSound,
  playBookOpenSound,
  playBookCloseSound,
} from '../../shared/audio';
import { useShake } from '../../shared/useShake';
import { randomInt } from '../../shared/random';

export const AnswersBookTool: React.FC<ToolProps> = ({
  soundEnabled,
  shakeEnabled,
  onRecord,
  presetQuestion,
  onConsumePreset,
}) => {
  const [question, setQuestion] = useState('');
  const [phase, setPhase] = useState<'closed' | 'flipping' | 'open'>('closed');
  const [currentAnswer, setCurrentAnswer] = useState<BookAnswer | null>(null);
  const [flipSamples, setFlipSamples] = useState<[BookAnswer, BookAnswer, BookAnswer]>(() => [
    BOOK_ANSWERS[0],
    BOOK_ANSWERS[17],
    BOOK_ANSWERS[42],
  ]);
  const [copied, setCopied] = useState(false);
  const [savingPoster, setSavingPoster] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const flipIntervalRef = useRef<number | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const holdStartTimeRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const lastIndexRef = useRef<number>(-1);

  useEffect(() => {
    if (presetQuestion) {
      setQuestion(presetQuestion);
      onConsumePreset?.();
    }
  }, [presetQuestion, onConsumePreset]);

  const clearTimers = useCallback(() => {
    if (flipIntervalRef.current !== null) {
      window.clearInterval(flipIntervalRef.current);
      flipIntervalRef.current = null;
    }
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const revealAnswer = useCallback(() => {
    clearTimers();
    isHoldingRef.current = false;

    let idx = randomInt(0, BOOK_ANSWERS.length - 1);
    if (idx === lastIndexRef.current && BOOK_ANSWERS.length > 1) {
      idx = (idx + 1) % BOOK_ANSWERS.length;
    }
    lastIndexRef.current = idx;
    const picked = BOOK_ANSWERS[idx];

    setCurrentAnswer(picked);
    setPhase('open');
    haptics.success();
    playBookOpenSound(soundEnabled);

    onRecord({
      toolId: 'answers',
      toolName: '答案之书',
      resultLabel: picked.zh,
      resultBadge: `P.${picked.page}`,
      tone: picked.tone,
      question: question.trim() || undefined,
      detail: picked.note,
    });
  }, [clearTimers, soundEnabled, onRecord, question]);

  const pickFlipSamples = useCallback((): [BookAnswer, BookAnswer, BookAnswer] => {
    const n = BOOK_ANSWERS.length;
    const a = randomInt(0, n - 1);
    const b = (a + randomInt(5, 29)) % n;
    const c = (b + randomInt(5, 29)) % n;
    return [BOOK_ANSWERS[a], BOOK_ANSWERS[b], BOOK_ANSWERS[c]];
  }, []);

  const startFlipping = useCallback(
    (autoFinishMs?: number) => {
      if (phase === 'flipping') return;
      clearTimers();
      setPhase('flipping');
      holdStartTimeRef.current = Date.now();
      haptics.light();
      playBookFlipTickSound(soundEnabled);
      setFlipSamples(pickFlipSamples());

      flipIntervalRef.current = window.setInterval(() => {
        setFlipSamples(pickFlipSamples());
        playBookFlipTickSound(soundEnabled);
        haptics.light();
      }, 115);

      if (autoFinishMs) {
        autoStopTimerRef.current = window.setTimeout(() => {
          revealAnswer();
        }, autoFinishMs);
      }
    },
    [phase, clearTimers, soundEnabled, revealAnswer, pickFlipSamples]
  );

  // 长按感应开始
  const handleHoldStart = (e: React.PointerEvent) => {
    e.preventDefault();
    if (phase === 'open') return;
    isHoldingRef.current = true;
    startFlipping();
  };

  // 松手定格：若只是轻点（<380ms），自动补足至 950ms 翻页仪式感再定格
  const handleHoldEnd = () => {
    if (!isHoldingRef.current || phase !== 'flipping') return;
    isHoldingRef.current = false;
    const elapsed = Date.now() - holdStartTimeRef.current;
    if (elapsed < 380) {
      const remaining = Math.max(450, 950 - elapsed);
      autoStopTimerRef.current = window.setTimeout(() => {
        revealAnswer();
      }, remaining);
    } else {
      revealAnswer();
    }
  };

  // 支持摇一摇翻页
  const handleShakeFlip = useCallback(() => {
    if (phase === 'flipping') return;
    startFlipping(1050);
  }, [phase, startFlipping]);

  useShake(handleShakeFlip, shakeEnabled);

  const handleCloseBook = () => {
    clearTimers();
    isHoldingRef.current = false;
    setPhase('closed');
    setCurrentAnswer(null);
    setCopied(false);
    haptics.light();
    playBookCloseSound(soundEnabled);
  };

  const handleCopy = async () => {
    if (!currentAnswer) return;
    const lines = [
      `【顺意 · 答案之书 · PAGE ${String(currentAnswer.page).padStart(3, '0')}】`,
      question.trim() ? `心中所问：${question.trim()}` : '',
      `「${currentAnswer.zh}」`,
      currentAnswer.en,
      `案头注脚：${currentAnswer.note}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCreatePoster = async () => {
    if (!currentAnswer || savingPoster) return;
    setSavingPoster(true);
    try {
      const url = await generateAnswersPoster({
        answer: currentAnswer,
        question: question.trim() || undefined,
      });
      setPosterUrl(url);
    } finally {
      setSavingPoster(false);
    }
  };

  const handleShareOrDownloadPoster = async () => {
    if (!posterUrl || !currentAnswer) return;
    const filename = `accord-answers-p${currentAnswer.page}.png`;
    try {
      const resp = await fetch(posterUrl);
      const blob = await resp.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `顺意 · 答案之书 P.${currentAnswer.page}`,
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
    <div className="h-full min-h-0 overflow-hidden flex flex-col w-full max-w-md mx-auto px-4 pt-1 pb-2">
      {/* 顶部标题与问事栏（固定不滚动） */}
      <div className="shrink-0 space-y-2 pb-2 border-b border-stone-800/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#DFC186]" />
            <span className="font-serif-cn text-sm tracking-[0.22em] text-[#F2ECE0]">
              答案之书
            </span>
          </div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#C8A96E]/65">
            Book of Answers
          </span>
        </div>

        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={36}
          placeholder="闭目默念心中所问（选填）…"
          className="w-full bg-transparent border-b border-stone-800 focus:border-[#C8A96E]/70 pb-1.5 text-xs text-[#EFE9DC] placeholder:text-stone-500 focus:outline-none transition-colors"
        />

        {phase === 'closed' && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {QUICK_ANSWER_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuestion(q)}
                className="shrink-0 px-2 py-0.5 text-[10.5px] border border-stone-800/90 bg-[#12100E] text-stone-400 hover:border-[#C8A96E]/45 hover:text-[#DFC186] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 中央主舞台：精装古籍（合书 / 高速翻页 / 摊开显答） */}
      <div className="flex-1 min-h-0 relative flex flex-col items-center justify-center py-3 select-none">
        {/* 柔和烛火光晕 */}
        <div
          className="pointer-events-none absolute w-72 h-72 rounded-full transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(200,169,110,0.16) 0%, rgba(130,86,40,0.05) 48%, transparent 74%)',
            opacity: phase === 'flipping' ? 1 : 0.72,
          }}
        />

        {/* 1. 合书态：藏蓝烫金精装硬壳封面 */}
        {phase === 'closed' && (
          <div
            onPointerDown={handleHoldStart}
            onPointerUp={handleHoldEnd}
            onPointerLeave={handleHoldEnd}
            onPointerCancel={handleHoldEnd}
            style={{ perspective: '1100px' }}
            className="relative z-10 flex flex-col items-center justify-center cursor-pointer touch-none"
          >
            <div
              className="relative w-56 h-76 animate-book-idle"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* 右侧米金刷边书口厚度（仿精装厚书黄白页边） */}
              <div
                className="absolute top-2 bottom-2 -right-3 w-3.5 rounded-r-sm border-y border-r border-[#C8A96E]/60"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #F4EAD2 0px, #C6AE7C 1.5px, #FAF3E2 3px)',
                  boxShadow: '6px 10px 24px rgba(0,0,0,0.75)',
                }}
              />

              {/* 精装藏蓝压纹硬壳封面 */}
              <div
                className="relative w-full h-full rounded-r-md rounded-l-[3px] border border-[#D8B979]/65 overflow-hidden flex flex-col items-center justify-between py-6 px-5"
                style={{
                  background:
                    'linear-gradient(148deg, #1B3159 0%, #102140 54%, #09142A 100%)',
                  boxShadow:
                    '-6px 14px 36px rgba(0,0,0,0.82), inset 10px 0 20px rgba(4,9,20,0.72), inset 0 1px 0 rgba(255,255,255,0.12)',
                }}
              >
                {/* 左侧书脊压痕槽 */}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#050B18]/85 via-[#D8B979]/18 to-transparent border-r border-[#D8B979]/30" />

                {/* 封面内框鎏金细线 */}
                <div className="pointer-events-none absolute inset-3 border border-[#DFC186]/42" />
                <div className="pointer-events-none absolute inset-4 border border-[#DFC186]/20" />

                {/* 四角鎏金包角 */}
                <span className="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#E8CC8E]/85" />
                <span className="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#E8CC8E]/85" />
                <span className="pointer-events-none absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#E8CC8E]/85" />
                <span className="pointer-events-none absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#E8CC8E]/85" />

                {/* 封面顶部小标 */}
                <p className="text-[9px] tracking-[0.28em] uppercase text-[#E5C98E]/80 pl-2">
                  Accord · Edition
                </p>

                {/* 封面中央星月徽章 + 书名 */}
                <div className="flex flex-col items-center gap-3 pl-2 text-center">
                  <div className="w-16 h-16 rounded-full border border-[#DFC186]/55 bg-[#0C1933]/55 flex items-center justify-center relative shadow-[inset_0_0_16px_rgba(223,193,134,0.14)]">
                    <div className="w-12 h-12 rounded-full border border-dashed border-[#DFC186]/45 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-[#F0D599]" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-serif-cn text-2xl font-semibold tracking-[0.3em] text-[#F9F1DF] pl-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
                      答案之书
                    </h2>
                    <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#DFC186]/80">
                      The Book of Answers
                    </p>
                  </div>
                </div>

                {/* 封面底部提示 */}
                <div className="pl-2 text-center">
                  <span className="text-[10px] tracking-[0.22em] text-[#B8C7E0]/75">
                    ✦ 静心默念 · 按住翻页 ✦
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-5 text-[11px] tracking-[0.18em] text-stone-400">
              {shakeEnabled
                ? '长按书本感应翻页 · 亦可轻点或晃动手机'
                : '长按书本或下方按钮感应翻页 · 轻点亦可翻开'}
            </p>
          </div>
        )}

        {/* 2 & 3. 3/4 视角非对称摊开实体书：左侧约 1/5 斜角透视已翻纸叠 + 右侧约 4/5 正面特写主页面 */}
        {(phase === 'flipping' || (phase === 'open' && currentAnswer)) && (
          <div
            onPointerUp={phase === 'flipping' ? handleHoldEnd : undefined}
            onPointerLeave={phase === 'flipping' ? handleHoldEnd : undefined}
            onPointerCancel={phase === 'flipping' ? handleHoldEnd : undefined}
            style={{ perspective: '1300px' }}
            className="relative z-10 w-full flex flex-col items-center justify-center touch-none"
          >
            {(() => {
              const displayItem =
                phase === 'open' && currentAnswer ? currentAnswer : flipSamples[0];
              const isFlipping = phase === 'flipping';
              const leftPageNum = Math.max(1, displayItem.page - 1);

              return (
                <div className="relative -ml-4 w-[calc(100%+16px)] pr-2">
                  {/* 书本整体容器（左 1/4 斜角翻开页直接顶住左边界 + 中缝书脊 + 右 3/4 竖向长方形正面特写页） */}
                  <div
                    className="relative w-full h-[424px] flex items-stretch"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* === 左侧：占约 1/4 宽度的斜角翻开左页，紧贴视图左边界自然延出 === */}
                    <div
                      className="relative w-[24%] min-w-[78px] max-w-[100px] shrink-0 my-[5px] -mr-[2px] z-10"
                      style={{
                        transform: 'perspective(760px) rotateY(22deg) skewY(-1.6deg)',
                        transformOrigin: 'right center',
                      }}
                    >
                      {/* 左侧藏蓝硬壳封底露边（左缘平直延出屏幕） */}
                      <div
                        className="absolute -inset-y-[5px] -left-[14px] right-0 border-y border-[#D8B979]/55 shadow-[-8px_18px_36px_rgba(0,0,0,0.82)]"
                        style={{
                          background:
                            'linear-gradient(180deg, #1A3057 0%, #0E1D38 52%, #081224 100%)',
                        }}
                      />

                      {/* 左侧斜角宣纸内页（从左边界延入中缝） */}
                      <div
                        className="relative w-[calc(100%+10px)] -ml-[10px] h-full border-y border-[#C3AC7E]/75 overflow-hidden px-3 py-4 flex flex-col justify-between"
                        style={{
                          background:
                            'linear-gradient(90deg, #E8DAC0 0%, #F5ECDA 34%, #DFCBA6 86%, #BFA77A 100%)',
                          boxShadow: 'inset -16px 0 22px -6px rgba(38,24,10,0.48)',
                        }}
                      >
                        <div className="text-[8px] font-serif-cn text-[#8B6F40]/70 tracking-[0.1em] border-b border-[#B59B69]/35 pb-1.5 blur-[0.4px]">
                          P.{String(leftPageNum).padStart(3, '0')}
                        </div>
                        {/* 隐约可见的斜角排版虚线与徽印 */}
                        <div className="space-y-2 opacity-35 blur-[0.8px]">
                          <div className="h-[2px] w-full bg-[#6E5634]/55 rounded-full" />
                          <div className="h-[2px] w-4/5 bg-[#6E5634]/45 rounded-full" />
                          <div className="h-[2px] w-3/5 bg-[#6E5634]/40 rounded-full" />
                          <div className="h-[2px] w-5/6 bg-[#6E5634]/35 rounded-full mt-3" />
                        </div>
                        <div className="text-[7px] tracking-[0.14em] uppercase text-[#8B6F40]/60 border-t border-[#B59B69]/30 pt-1.5">
                          Accord
                        </div>
                      </div>
                      {/* 贴合左页斜角轮廓的渐进毛玻璃虚化层（上下严丝合缝，柔和雾化不发黑） */}
                      <div
                        className="pointer-events-none absolute -inset-y-[6px] -left-[14px] w-[54px] z-20 backdrop-blur-[6px] bg-[#F5ECD8]/[0.10]"
                        style={{
                          WebkitMaskImage:
                            'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 36%, rgba(0,0,0,0) 100%)',
                          maskImage:
                            'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 36%, rgba(0,0,0,0) 100%)',
                        }}
                      />
                    </div>

                    {/* === 中央装订书脊中缝 + 垂下暗红丝带书签 === */}
                    <div className="relative w-0 z-20">
                      <div className="pointer-events-none absolute top-[6px] bottom-[6px] -left-2.5 w-5 bg-gradient-to-r from-transparent via-[#24160A]/52 to-transparent" />
                      <div className="pointer-events-none absolute top-[6px] bottom-[6px] -left-[0.5px] w-[1px] bg-[#1E1309]/65" />
                      {/* 暗红鎏金书签带 */}
                      <div
                        className="pointer-events-none absolute -bottom-5 -left-[7px] w-3.5 h-8"
                        style={{
                          background:
                            'linear-gradient(180deg, #7D1E1B 0%, #AA2E28 70%, #681613 100%)',
                          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.65)',
                        }}
                      />
                    </div>

                    {/* === 右侧：占主要位置的打开页正面特写（藏蓝硬壳右底衬 + 舒展暖黄宣纸） === */}
                    <div
                      className="relative flex-1 min-w-0 p-[6px] pl-0 rounded-r-[6px] border-y border-r border-[#D8B979]/60 shadow-[12px_22px_50px_rgba(0,0,0,0.85)]"
                      style={{
                        background:
                          'linear-gradient(180deg, #1B325B 0%, #0E1D38 52%, #081224 100%)',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      {/* 右侧多层未翻纸页厚书口 */}
                      <div
                        className="pointer-events-none absolute top-[9px] bottom-[9px] right-[1px] w-[8px] rounded-r-[2px]"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, #C7B188 0px, #F7EFE0 1.5px, #D7C5A2 3px)',
                        }}
                      />

                      {/* 正面特写暖黄宣纸主页面 */}
                      <div
                        className="relative w-full h-full mr-[5px] rounded-r-[3px] border-y border-r border-[#C5AF82]/75 px-5 py-5 flex flex-col justify-between overflow-y-auto no-scrollbar text-[#2C2218]"
                        style={{
                          background:
                            'linear-gradient(90deg, #DFCCA8 0%, #F7EFE0 11%, #FCF8EE 78%, #EFE2C7 100%)',
                          boxShadow: 'inset 18px 0 24px -10px rgba(42,28,12,0.42)',
                        }}
                      >
                        {/* 极细微古籍棉纸纤维肌理（增强纸张真实触感） */}
                        <div
                          className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-multiply"
                          style={{
                            backgroundImage:
                              'radial-gradient(#5A462C 0.55px, transparent 0.55px), radial-gradient(#8C724C 0.45px, transparent 0.45px)',
                            backgroundSize: '12px 12px, 19px 19px',
                            backgroundPosition: '0 0, 6px 8px',
                          }}
                        />
                        {/* 内页复古鎏金细框 */}
                        <div className="pointer-events-none absolute inset-2.5 border border-[#AE915B]/34" />

                        {/* 顶部页码 + 语境标（油墨融纸） */}
                        <div
                          className={`relative flex items-center justify-between text-[10.5px] tracking-[0.2em] text-[#7D633A]/85 mix-blend-multiply border-b border-[#B59A68]/35 pb-2 transition-all duration-300 ${
                            isFlipping ? 'blur-[1px] opacity-70' : 'blur-0 opacity-100'
                          }`}
                        >
                          <span className="font-serif-cn font-medium tabular-nums">
                            PAGE · {String(displayItem.page).padStart(3, '0')}
                          </span>
                          <span className="text-[10px] tracking-[0.15em] text-[#735D3E]/85">
                            {displayItem.tone === 'positive'
                              ? '✦ 顺势启示'
                              : displayItem.tone === 'negative'
                                ? '✦ 止损示警'
                                : '✦ 静观留白'}
                          </span>
                        </div>

                        {/* 中央正面特写核心答案（书版印刷体 + 松烟墨融纸 + 铅字微压痕） */}
                        <div
                          className={`relative flex-1 flex flex-col items-center justify-center text-center px-1.5 py-4 space-y-3 mix-blend-multiply transition-all duration-300 ${
                            isFlipping ? 'blur-[2.4px] opacity-72' : 'blur-0 opacity-100'
                          }`}
                        >
                          {!isFlipping && question.trim() && (
                            <p className="text-[11px] font-serif-cn text-[#6D5A42]/80 tracking-[0.1em] line-clamp-1 px-1">
                              问：「{question.trim()}」
                            </p>
                          )}
                          <h3
                            className="font-serif-cn text-[23px] leading-[1.52] font-medium tracking-[0.16em] text-[#2B2117]/88"
                            style={{
                              textShadow:
                                '0 0.6px 0 rgba(255,250,238,0.55), 0 0 0.7px rgba(43,33,23,0.22)',
                            }}
                          >
                            {displayItem.zh}
                          </h3>
                          <p
                            className="font-serif italic text-[11.5px] leading-relaxed tracking-[0.04em] text-[#765B33]/82"
                            style={{
                              textShadow: '0 0.5px 0 rgba(255,250,238,0.45)',
                            }}
                          >
                            {displayItem.en}
                          </p>
                        </div>

                        {/* 底部案头注脚（书版小号宋体融纸） */}
                        <div
                          className={`relative border-t border-[#B59A68]/35 pt-2.5 mix-blend-multiply transition-all duration-300 ${
                            isFlipping ? 'blur-[2px] opacity-55' : 'blur-0 opacity-100'
                          }`}
                        >
                          <p className="text-[9.5px] font-serif-cn tracking-[0.2em] text-[#7F6438]/85 mb-1">
                            案头注脚
                          </p>
                          <p
                            className="text-[11.5px] leading-[1.68] tracking-[0.05em] text-[#453728]/85 font-serif-cn"
                            style={{
                              textShadow: '0 0.5px 0 rgba(255,250,238,0.4)',
                            }}
                          >
                            {displayItem.note}
                          </p>
                        </div>
                      </div>

                      {/* === 长按翻页时：3 层带模糊文字的宣纸以中缝书脊为轴从右向左 3D 疾翻 === */}
                      {isFlipping &&
                        [
                          { sample: flipSamples[1], delay: '0ms' },
                          { sample: flipSamples[2], delay: '120ms' },
                          { sample: flipSamples[0], delay: '240ms' },
                        ].map((layer, idx) => (
                          <div
                            key={idx}
                            className="pointer-events-none absolute top-[6px] bottom-[6px] left-0 right-[9px] px-5 py-5 flex flex-col justify-between overflow-hidden rounded-r-[3px] border border-[#C7B080]/80 shadow-xl z-30 animate-book-flip"
                            style={{
                              animationDelay: layer.delay,
                              background:
                                'linear-gradient(90deg, #E1CCA6 0%, #FAF4E6 14%, #F7EFE0 85%, #EBDCBC 100%)',
                              boxShadow: 'inset 14px 0 20px -8px rgba(42,28,12,0.34)',
                            }}
                          >
                            <div className="pointer-events-none absolute inset-2.5 border border-[#AE915B]/30" />
                            <div className="flex items-center justify-between text-[10px] text-[#846738]/75 border-b border-[#B59A68]/30 pb-2 blur-[1px]">
                              <span className="font-serif-cn tabular-nums">
                                PAGE · {String(layer.sample.page).padStart(3, '0')}
                              </span>
                              <span>✦</span>
                            </div>

                            <div className="flex-1 flex flex-col items-center justify-center text-center px-1.5 space-y-2.5 blur-[2.5px] opacity-80">
                              <p className="font-serif-cn text-[22px] font-semibold tracking-[0.14em] text-[#1D150E] leading-snug">
                                {layer.sample.zh}
                              </p>
                              <p className="font-serif italic text-[11px] text-[#826436]">
                                {layer.sample.en}
                              </p>
                            </div>

                            <div className="border-t border-[#B59A68]/30 pt-2 blur-[2px] opacity-55">
                              <p className="text-[11px] text-[#463828] line-clamp-2 font-serif-cn">
                                {layer.sample.note}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* 底部状态轻提示 */}
                  <p className="mt-5 text-center text-[11px] tracking-[0.18em] text-[#E8CE96]/85 tabular-nums">
                    {isFlipping
                      ? `P.${String(flipSamples[0].page).padStart(3, '0')} · 凭直觉松手定格答案`
                      : `已停驻第 ${currentAnswer?.page} 页 · 答案自在心中`}
                  </p>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* 底部固定操作区（永不滚动） */}
      <div className="shrink-0 pt-2 border-t border-stone-800/80">
        {phase !== 'open' ? (
          <button
            type="button"
            onPointerDown={handleHoldStart}
            onPointerUp={handleHoldEnd}
            onPointerLeave={handleHoldEnd}
            onPointerCancel={handleHoldEnd}
            className={`w-full py-3 border font-serif-cn text-sm tracking-[0.3em] transition-all cursor-pointer select-none touch-none ${
              phase === 'flipping'
                ? 'border-[#DFC186] bg-[#C8A96E]/22 text-[#FFF7E6] scale-[0.99]'
                : 'border-[#C8A96E]/55 bg-[#C8A96E]/[0.09] hover:bg-[#C8A96E]/[0.16] text-[#F2ECE0]'
            }`}
          >
            {phase === 'flipping' ? '松 手 定 格 答 案' : '按 住 感 应 翻 页'}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreatePoster}
              disabled={savingPoster}
              className="flex-1 py-2.5 px-3 border border-[#C8A96E]/70 bg-[#C8A96E]/15 hover:bg-[#C8A96E]/25 text-[#F4EFE4] font-serif-cn text-xs tracking-[0.18em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>{savingPoster ? '绘制中…' : '生成书签分享图'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-2.5 border border-stone-800 bg-[#12100E] text-xs text-stone-300 hover:border-[#C8A96E]/50 hover:text-[#DFC186] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#DFC186]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? '已复制' : '复制'}</span>
            </button>

            <button
              type="button"
              onClick={handleCloseBook}
              className="px-3 py-2.5 border border-stone-800 bg-[#12100E] text-xs text-stone-300 hover:border-[#C8A96E]/50 hover:text-[#DFC186] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>再问</span>
            </button>
          </div>
        )}
      </div>

      {/* 朋友圈高清书签分享图预览弹窗 */}
      {posterUrl && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/82 backdrop-blur-sm">
          <div className="w-full max-w-sm flex flex-col max-h-[90vh] border border-[#C8A96E]/45 bg-[#14110F] p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-serif-cn text-xs tracking-[0.2em] text-[#E8CE96]">
                答案之书 · 朋友圈典藏图
              </span>
              <button
                type="button"
                onClick={() => setPosterUrl(null)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto flex justify-center bg-[#0A0807] border border-stone-800/80 p-2">
              <img
                src={posterUrl}
                alt="答案之书结果分享图"
                className="max-h-[62vh] w-auto object-contain shadow-xl"
              />
            </div>

            <p className="text-center text-[10.5px] text-stone-400">
              手机可长按图片直接存相册发朋友圈，或点击下方保存
            </p>

            <button
              type="button"
              onClick={handleShareOrDownloadPoster}
              className="w-full py-2.5 border border-[#C8A96E]/75 bg-[#C8A96E]/18 text-[#F4EFE4] font-serif-cn text-xs tracking-[0.2em] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>保存 / 分享高清图</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
