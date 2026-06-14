'use client';

import type { RecordingState } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Brain, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface StatusMessageProps {
  state: RecordingState;
  transcript?: string;
  title?: string;
  error?: string;
}

const stateConfig: Record<
  RecordingState,
  {
    label: string;
    icon: React.ReactNode;
    variant: 'default' | 'neon' | 'purple' | 'destructive' | 'secondary';
  }
> = {
  idle: {
    label: '就绪',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    variant: 'secondary',
  },
  recording: {
    label: '聆听中...',
    icon: (
      <span className="relative flex h-3.5 w-3.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75" />
        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-neon-green" />
      </span>
    ),
    variant: 'default',
  },
  transcribing: {
    label: '识别中...',
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    variant: 'neon',
  },
  'agent-thinking': {
    label: 'AI 思考中...',
    icon: <Brain className="w-3.5 h-3.5 animate-pulse" />,
    variant: 'purple',
  },
  rendering: {
    label: '渲染图表中...',
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    variant: 'default',
  },
  rendered: {
    label: '已完成',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    variant: 'default',
  },
  error: {
    label: '错误',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
    variant: 'destructive',
  },
};

export default function StatusMessage({ state, transcript, title, error }: StatusMessageProps) {
  const config = stateConfig[state];

  return (
    <Card className="border-surface-light bg-[#1a1a2e]">
      <CardContent className="p-4 space-y-3">
        {/* 状态徽章 */}
        <div className="flex items-center gap-2">
          <Badge variant={config.variant} className="gap-1.5 py-1">
            {config.icon}
            <span>{config.label}</span>
          </Badge>
          {state === 'recording' && <span className="text-xs text-gray-500">请说话...</span>}
        </div>

        {/* 识别文本 */}
        {transcript && (
          <div className="animate-fade-in">
            <p className="text-xs text-gray-500 mb-1">识别文本</p>
            <p className="text-sm text-gray-200 bg-surface-dark rounded-lg p-3 border border-surface-light">
              &ldquo;{transcript}&rdquo;
            </p>
          </div>
        )}

        {/* 图表标题 */}
        {title && (state === 'rendered' || state === 'rendering') && (
          <div className="animate-fade-in">
            <p className="text-xs text-gray-500 mb-1">图表标题</p>
            <p className="text-sm text-neon-green font-medium">{title}</p>
          </div>
        )}

        {/* 错误信息 */}
        {error && (
          <div className="animate-fade-in bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
