import type { SkillportBridge } from './lib/types';

declare global {
  interface Window {
    skillport: SkillportBridge;
  }
}

export {};
