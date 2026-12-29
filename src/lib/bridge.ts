import type { SkillportBridge } from './types';

/**
 * Типизированный мост к main-процессу Electron (см. electron/preload.cjs).
 * Renderer не имеет прямого доступа к Node.js.
 */
export const bridge: SkillportBridge = window.skillport;
