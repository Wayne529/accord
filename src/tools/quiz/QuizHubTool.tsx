import React, { useState } from 'react';
import { Sparkles, ChevronRight, Lock } from 'lucide-react';
import type { ToolProps } from '../types';
import { HogwartsQuiz } from './HogwartsQuiz';
import { MbtiQuiz } from './MbtiQuiz';

interface QuizMeta {
  id: string;
  title: string;
  enTitle: string;
  subtitle: string;
  meta: string;
  available: boolean;
}

/**
 * 趣味测试注册表（可扩展：后续可继续加入守护神、希腊主神、MBTI 等）
 */
const QUIZ_LIST: QuizMeta[] = [
  {
    id: 'hogwarts',
    title: '霍格沃茨分院仪式',
    enTitle: 'HOGWARTS SORTING',
    subtitle: '官方 Pottermore 中文版题库 · 支持快速初测与全量 28 题深度分院',
    meta: '初步 10 题 / 进阶 28 题 · 含分院帽特效与羊皮纸录取书',
    available: true,
  },
  {
    id: 'mbti',
    title: 'MBTI 十六型人格深度测试',
    enTitle: '16 PERSONALITIES',
    subtitle: '7 级双向人格量表 · 五维光谱、荣格八维认知栈与深度分析报告',
    meta: '精测 20 题 / 深度 40 题 · 含专属人格插画与黑金简图',
    available: true,
  },
  {
    id: 'patronus',
    title: '呼神护卫 · 守护神测试',
    enTitle: 'PATRONUS CHARM',
    subtitle: '唤醒内心最纯粹的记忆，召唤属于你的银色守护神',
    meta: '敬请期待',
    available: false,
  },
  {
    id: 'olympus',
    title: '奥林匹斯主神原型',
    enTitle: 'OLYMPUS ARCHETYPE',
    subtitle: '探寻你灵魂深处最契合的古希腊神明原型与天赋能量',
    meta: '敬请期待',
    available: false,
  },
];

export const QuizHubTool: React.FC<ToolProps> = (props) => {
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  if (activeQuizId === 'hogwarts') {
    return <HogwartsQuiz {...props} onBack={() => setActiveQuizId(null)} />;
  }
  if (activeQuizId === 'mbti') {
    return <MbtiQuiz {...props} onBack={() => setActiveQuizId(null)} />;
  }

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-5 pt-2 pb-5 gap-4">
      <div className="border-b border-stone-800/80 pb-3 space-y-1">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#DFC186]" />
          <h2 className="font-serif-cn text-base tracking-[0.22em] text-[#F2ECE0]">
            趣味测试馆
          </h2>
        </div>
        <p className="text-xs text-stone-400">
          以经典仪式与象征原型，照见你内心隐藏的另一面
        </p>
      </div>

      <div className="space-y-3">
        {QUIZ_LIST.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={!item.available}
            onClick={() => item.available && setActiveQuizId(item.id)}
            className={`w-full text-left p-4 border transition-all ${
              item.available
                ? 'border-[#C8A96E]/45 bg-gradient-to-br from-[#231912]/90 via-[#151210]/95 to-[#0F0D0B] hover:border-[#C8A96E]/85 active:scale-[0.99] cursor-pointer group'
                : 'border-stone-800/70 bg-[#12100E]/60 opacity-55 cursor-not-allowed'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <p className="text-[10px] tracking-[0.28em] text-[#C8A96E]/75 uppercase">
                  {item.enTitle}
                </p>
                <h3 className="font-serif-cn text-base font-semibold tracking-[0.16em] text-[#F4EFE4] group-hover:text-[#F8E4BA] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-stone-400 leading-relaxed">
                  {item.subtitle}
                </p>
                <p className="text-[11px] text-[#DFC186]/80 pt-1">{item.meta}</p>
              </div>

              <div className="shrink-0 mt-1 text-stone-500 group-hover:text-[#E8CE96] transition-colors">
                {item.available ? (
                  <ChevronRight className="w-5 h-5" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
