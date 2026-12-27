import type { ComponentType } from 'react';
import type { HistoryRecord } from '../shared/history';
import type { IslandTone } from '../components/DynamicIsland';

export interface IslandTriggerPayload {
  mode: 'loading' | 'result';
  shortLabel?: string;
  title: string;
  subtitle?: string;
  tone?: IslandTone;
  durationMs?: number;
}

export interface ToolProps {
  soundEnabled: boolean;
  shakeEnabled: boolean;
  onRecord: (entry: Omit<HistoryRecord, 'id' | 'timestamp'>) => void;
  onIsland?: (payload: IslandTriggerPayload) => void;
  presetQuestion?: string;
  presetSubTool?: string;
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
