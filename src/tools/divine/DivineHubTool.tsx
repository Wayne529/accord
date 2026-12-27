import React, { useState, useEffect } from 'react';
import { JiaobeiTool } from '../jiaobei/JiaobeiTool';
import { CoinTool } from '../coin/CoinTool';
import { LotsTool } from '../lots/LotsTool';
import type { ToolProps } from '../types';

type DivineSubId = 'jiaobei' | 'coin' | 'lots';

const SUB_TOOLS: Array<{ id: DivineSubId; label: string }> = [
  { id: 'jiaobei', label: '掷圣杯' },
  { id: 'coin', label: '抛硬币' },
  { id: 'lots', label: '求灵签' },
];

/**
 * 「问卦」聚合器：收纳三大 3D 决疑器物（掷圣杯 · 抛硬币 · 求灵签）
 * 后续新增电子木鱼、六爻等高频器物也可直接扩展于此，保持底部导航永远 4 栏克制。
 */
export const DivineHubTool: React.FC<ToolProps> = (props) => {
  const [subId, setSubId] = useState<DivineSubId>('jiaobei');

  useEffect(() => {
    if (
      props.presetSubTool === 'jiaobei' ||
      props.presetSubTool === 'coin' ||
      props.presetSubTool === 'lots'
    ) {
      setSubId(props.presetSubTool);
    }
  }, [props.presetSubTool]);

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col w-full">
      {/* 极简二级切换栏（不占过多高度，保留 3D 沉浸案台主视觉） */}
      <div className="shrink-0 w-full max-w-md mx-auto px-6 pb-1.5 flex items-center justify-center gap-7">
        {SUB_TOOLS.map((item) => {
          const active = item.id === subId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubId(item.id)}
              className={`relative pb-1 text-xs font-serif-cn tracking-[0.22em] transition-colors cursor-pointer ${
                active ? 'text-[#E8CE96]' : 'text-stone-500 hover:text-stone-300'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-1/2 -translate-x-1/2 bottom-0 h-[1.5px] transition-all duration-300 ${
                  active ? 'w-5 bg-[#C8A96E]' : 'w-0 bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* 对应 3D 器物子模块 */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {subId === 'jiaobei' && <JiaobeiTool {...props} />}
        {subId === 'coin' && <CoinTool {...props} />}
        {subId === 'lots' && <LotsTool {...props} />}
      </div>
    </div>
  );
};
