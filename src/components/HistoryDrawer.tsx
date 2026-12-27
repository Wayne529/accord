import React, { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import type { HistoryRecord } from '../shared/history';
import { TOOL_REGISTRY } from '../tools/registry';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  records: HistoryRecord[];
  onClear: (toolId?: string) => void;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (isToday) return `今天 ${hh}:${mm}`;
  return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}`;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  open,
  onClose,
  records,
  onClear,
}) => {
  const [filterTool, setFilterTool] = useState<string>('all');

  if (!open) return null;

  const matchesFilter = (toolId: string) => {
    if (filterTool === 'all') return true;
    if (filterTool === 'divine') {
      return toolId === 'jiaobei' || toolId === 'coin' || toolId === 'lots';
    }
    return toolId === filterTool;
  };

  const filtered = records.filter((r) => matchesFilter(r.toolId));

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md mx-auto max-h-[76vh] flex flex-col bg-[#141210]/95 border-t border-stone-800/90 shadow-2xl pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800/80">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-serif-cn text-base tracking-[0.2em] text-[#EFE9DC]">
              问心录
            </h2>
            <span className="text-[11px] text-stone-500 tabular-nums">
              {filtered.length} 条
            </span>
          </div>

          <div className="flex items-center gap-3">
            {filtered.length > 0 && (
              <button
                type="button"
                onClick={() => onClear(filterTool === 'all' ? undefined : filterTool)}
                className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清空
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭历史记录"
              className="p-1 text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 分类筛选 */}
        <div className="flex items-center gap-5 px-6 py-3 border-b border-stone-800/60 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: '全部' },
            ...TOOL_REGISTRY.map((t) => ({ id: t.id, label: t.name })),
          ].map((tab) => {
            const active = filterTool === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTool(tab.id)}
                className={`shrink-0 text-xs tracking-[0.14em] transition-colors cursor-pointer ${
                  active ? 'text-[#DFC186]' : 'text-stone-500 hover:text-stone-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 列表 */}
        <div className="flex-1 overflow-y-auto px-6 py-2 divide-y divide-stone-800/60">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-xs tracking-[0.18em] text-stone-600">
              尚无记录
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-stone-500">
                    <span>{item.toolName}</span>
                    <span>·</span>
                    <span className="tabular-nums">{formatTime(item.timestamp)}</span>
                  </div>
                  {item.question && (
                    <p className="mt-1 text-sm text-[#E8E1D3] truncate">
                      {item.question}
                    </p>
                  )}
                  {item.detail && (
                    <p className="mt-0.5 text-xs text-stone-500">{item.detail}</p>
                  )}
                </div>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  <span
                    className={`font-serif-cn text-xs tracking-[0.16em] px-2 py-0.5 border ${
                      item.tone === 'positive'
                        ? 'border-[#C8A96E]/55 text-[#DFC186]'
                        : item.tone === 'neutral'
                          ? 'border-amber-700/50 text-amber-300/90'
                          : 'border-stone-700 text-stone-400'
                    }`}
                  >
                    {item.resultLabel}
                  </span>
                  {item.resultBadge && (
                    <span className="text-[10px] text-stone-500 tabular-nums">
                      {item.resultBadge}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
