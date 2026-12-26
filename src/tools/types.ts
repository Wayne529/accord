import type { ComponentType } from 'react';
import type { HistoryRecord } from '../shared/history';
import type { PillTone } from '../components/DynamicPill';

export interface PillTriggerPayload {
  mode: 'loading' | 'result';
  title: string;
  subtitle?: string;
  tone?: PillTone;
  durationMs?: number;
}

export interface ToolProps {
  soundEnabled: boolean;
  shakeEnabled: boolean;
  onRecord: (entry: Omit<HistoryRecord, 'id' | 'timestamp'>) => void;
  onPill?: (payload: PillTriggerPayload) => void;
  presetQuestion?: string;
  onConsumePreset?: () => void;
  onNavigateTool?: (toolId: string, presetQuestion?: string) => void;
}

export interface ToolModule {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  accent: 'vermilion' | 'gold';
  Component: ComponentType<ToolProps>;
}
