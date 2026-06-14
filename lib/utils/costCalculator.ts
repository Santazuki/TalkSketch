/**
 * MIMO Token Plan 费用计算
 * 计费规则: 1 RMB ≈ 100,000,000 Credits
 * Token 兑换: 1 Token ≈ 1-4 Credits（取中值 2.5）
 */

const CREDITS_PER_RMB = 100_000_000;
const CREDITS_PER_TOKEN = 2.5; // 1-4 的中值估计

export interface TokenUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
}

export function calcTokensFromUsage(usage: TokenUsage | null): number {
  if (!usage) return 0;
  return usage.total_tokens || 0;
}

export function calcCostFromTokens(tokens: number): number {
  const credits = tokens * CREDITS_PER_TOKEN;
  return credits / CREDITS_PER_RMB;
}

export function calcCostFromUsage(usage: TokenUsage | null): number {
  return calcCostFromTokens(calcTokensFromUsage(usage));
}

export function formatCost(rmb: number): string {
  if (rmb < 0.0001) return '< ¥0.0001';
  if (rmb < 0.01) return `¥${rmb.toFixed(6)}`;
  if (rmb < 1) return `¥${rmb.toFixed(4)}`;
  return `¥${rmb.toFixed(2)}`;
}
