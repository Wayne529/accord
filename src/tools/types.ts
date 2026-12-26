import type { ComponentType } from 'react';
import type { HistoryRecord } from '../shared/history';

export interface ToolProps {
  soundEnabled: boolean;
  shakeEnabled: boolean;
  onRecord: (entry: Omit<HistoryRecord, 'id' | 'timestamp'>) => void;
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
