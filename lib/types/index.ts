// 基础类型定义
export interface Position {
  x: number;
  y: number;
}

export interface PositionPercent {
  x: number;
  y: number;
}

export interface Size {
  circle: number;
  rectangle: number;
  line: number;
}

export interface DrawOptions {
  color?: string;
  lineWidth?: number;
  fill?: boolean;
}

export interface CommandParams {
  position?: string;
  size?: string;
  color?: string | null;
  colorName?: string | null;
  width?: number;
  widthName?: string;
}

export interface Command {
  type: string;
  params?: CommandParams;
}

export interface ColorInfo {
  name: string;
  value: string;
}

// ========== Agent & Mermaid 类型 ==========

export interface MermaidCode {
  code: string;
  title: string;
}

export interface AgentRequest {
  text: string;
  history: ConversationEntry[];
}

export interface AgentResponse {
  mermaidCode?: string;
  title?: string;
  error?: 'not_supported' | 'fallback_canvas' | string;
}

export interface ConversationEntry {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  mermaidCode?: string;
  title?: string;
}

// ========== ASR 类型 ==========

export interface TranscribeRequest {
  audio: string; // "data:audio/webm;base64,..."
}

export interface TranscribeResponse {
  text: string;
}

// ========== UI 状态类型 ==========

export type RecordingState =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'agent-thinking'
  | 'rendering'
  | 'rendered'
  | 'error';

// ========== 费用类型 ==========

export interface CostBreakdown {
  asrCalls: number;
  agentCalls: number;
  asrTokens: number;
  agentTokens: number;
  asrCost: number;
  agentCost: number;
  total: number;
}
