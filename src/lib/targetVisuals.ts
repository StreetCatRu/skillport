import {
  Asterisk,
  Bot,
  Braces,
  Gem,
  Hexagon,
  MousePointer2,
  Orbit,
  SquareTerminal,
  Workflow,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { TargetId, TargetInfo, TargetKind } from './types';

export type TargetTone = 'lime' | 'aqua' | 'iris' | 'amber';

export interface TargetVisual {
  name: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  tone: TargetTone;
}

/**
 * Визуальные метаданные агентов. Названия продублированы из electron/targets.cjs,
 * чтобы интерфейс мог отрисовать цель установки до завершения определения.
 */
export const TARGET_VISUALS: Record<TargetId, TargetVisual> = {
  opencode: { name: 'OpenCode', icon: SquareTerminal, tone: 'lime' },
  claude: { name: 'Claude Code', icon: Asterisk, tone: 'amber' },
  codex: { name: 'Codex', icon: Braces, tone: 'aqua' },
  cursor: { name: 'Cursor', icon: MousePointer2, tone: 'iris' },
  copilot: { name: 'GitHub Copilot CLI', icon: Bot, tone: 'lime' },
  cline: { name: 'Cline', icon: Workflow, tone: 'aqua' },
  gemini: { name: 'Gemini CLI', icon: Gem, tone: 'iris' },
  qwen: { name: 'Qwen Code', icon: Hexagon, tone: 'amber' },
  antigravity: { name: 'Antigravity', icon: Orbit, tone: 'lime' },
};

export const TARGET_KIND_LABELS: Record<TargetKind, string> = {
  cli: 'CLI',
  ide: 'IDE',
  hybrid: 'CLI и IDE',
};

export type EnvState = 'pending' | 'ok' | 'off';

export function getTargetState(
  target: TargetInfo | null | undefined,
  checking: boolean,
): EnvState {
  if (checking && !target) return 'pending';
  return target?.installed ? 'ok' : 'off';
}
