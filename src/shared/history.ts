import { useState, useCallback, useEffect } from 'react';

export interface HistoryRecord {
  id: string;
  toolId: string;
  toolName: string;
  resultLabel: string;
  resultBadge?: string;
  tone: 'positive' | 'neutral' | 'negative';
  question?: string;
  detail?: string;
  timestamp: number;
}

const STORAGE_KEY = 'shunyi_history_v1';
const MAX_RECORDS = 100;

function loadHistory(): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useHistory() {
  const [records, setRecords] = useState<HistoryRecord[]>(loadHistory);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore quota error
    }
  }, [records]);

  const addRecord = useCallback((entry: Omit<HistoryRecord, 'id' | 'timestamp'>) => {
    const newItem: HistoryRecord = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    setRecords((prev) => [newItem, ...prev].slice(0, MAX_RECORDS));
  }, []);

  const clearHistory = useCallback((toolId?: string) => {
    if (!toolId) {
      setRecords([]);
    } else {
      setRecords((prev) => prev.filter((item) => item.toolId !== toolId));
    }
  }, []);

  return { records, addRecord, clearHistory };
}
