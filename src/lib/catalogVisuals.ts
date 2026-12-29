import { Blocks, Plug, Sparkles } from 'lucide-react';
import type { ComponentType } from 'react';
import type { CatalogKind } from './types';

export type CatalogTone = 'lime' | 'aqua' | 'iris';

export interface CatalogVisual {
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  tone: CatalogTone;
}

export const KIND_VISUALS: Record<CatalogKind, CatalogVisual> = {
  skill: { icon: Sparkles, tone: 'lime' },
  mcp: { icon: Plug, tone: 'aqua' },
  plugin: { icon: Blocks, tone: 'iris' },
};
