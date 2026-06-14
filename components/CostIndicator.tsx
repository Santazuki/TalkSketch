'use client';

import type { CostBreakdown } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Coins } from 'lucide-react';
import { formatCost } from '@/lib/utils/costCalculator';

interface CostIndicatorProps {
  costBreakdown: CostBreakdown;
}

export default function CostIndicator({ costBreakdown }: CostIndicatorProps) {
  const { asrCalls, agentCalls, asrTokens, agentTokens, asrCost, agentCost, total } = costBreakdown;
  const totalTokens = asrTokens + agentTokens;

  return (
    <Card className="border-surface-light bg-[#1a1a2e]">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-300">
          <Coins className="w-4 h-4 text-neon-green" />
          API 调用统计
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-gray-400">
            <span>语音识别 (ASR)</span>
            <span>
              {asrCalls} 次 · {asrTokens.toLocaleString()} tokens
            </span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Agent 推理</span>
            <span>
              {agentCalls} 次 · {agentTokens.toLocaleString()} tokens
            </span>
          </div>
          <div className="border-t border-surface-light pt-1.5 flex justify-between text-gray-400">
            <span>Token 合计</span>
            <span>{totalTokens.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-neon-green font-medium">
            <span>预估费用</span>
            <span>
              {formatCost(total)} (ASR {formatCost(asrCost)} + Agent {formatCost(agentCost)})
            </span>
          </div>
        </div>

        <p className="text-xs text-gray-600">
          MIMO Token Plan · 1 RMB ≈ 1亿 Credits · 1 Token ≈ 2.5 Credits
        </p>
      </CardContent>
    </Card>
  );
}
