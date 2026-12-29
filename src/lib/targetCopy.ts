import type { MessageKey } from './i18nCore';
import type { TargetId, ToolId } from './types';

const TARGET_DESC: Record<TargetId, MessageKey> = {
  opencode: 'targets.desc.opencode',
  claude: 'targets.desc.claude',
  codex: 'targets.desc.codex',
  cursor: 'targets.desc.cursor',
  copilot: 'targets.desc.copilot',
  cline: 'targets.desc.cline',
  gemini: 'targets.desc.gemini',
  qwen: 'targets.desc.qwen',
  antigravity: 'targets.desc.antigravity',
};

const TARGET_NOTE: Record<TargetId, MessageKey> = {
  opencode: 'targets.note.opencode',
  claude: 'targets.note.claude',
  codex: 'targets.note.codex',
  cursor: 'targets.note.cursor',
  copilot: 'targets.note.copilot',
  cline: 'targets.note.cline',
  gemini: 'targets.note.gemini',
  qwen: 'targets.note.qwen',
  antigravity: 'targets.note.antigravity',
};

export function targetDescriptionKey(id: TargetId): MessageKey {
  return TARGET_DESC[id];
}

export function targetInstallNoteKey(id: TargetId): MessageKey {
  return TARGET_NOTE[id];
}

const TOOL_LABEL: Record<ToolId, MessageKey> = {
  npx: 'tool.npx.label',
  uvx: 'tool.uvx.label',
  git: 'tool.git.label',
  bun: 'tool.bun.label',
};

const TOOL_HINT: Record<ToolId, MessageKey> = {
  npx: 'tool.npx.hint',
  uvx: 'tool.uvx.hint',
  git: 'tool.git.hint',
  bun: 'tool.bun.hint',
};

export function toolLabelKey(id: ToolId): MessageKey | null {
  return TOOL_LABEL[id] ?? null;
}

export function toolHintKey(id: ToolId): MessageKey | null {
  return TOOL_HINT[id] ?? null;
}
