'use client';

import { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { RefreshCw, AlertCircle, Code2, FileChartColumn } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

// 初始化 mermaid 为深色主题
let mermaidInitialized = false;

function initMermaid() {
  if (mermaidInitialized) return;
  mermaidInitialized = true;

  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    logLevel: 'error',
    themeVariables: {
      darkMode: true,
      background: '#1a1a2e',
      primaryColor: '#00ff88',
      primaryTextColor: '#e0e0e0',
      primaryBorderColor: '#333355',
      lineColor: '#00d4ff',
      secondaryColor: '#252540',
      tertiaryColor: '#1a1a2e',
      noteBkgColor: '#252540',
      noteTextColor: '#e0e0e0',
      fontSize: '16px',
    },
  });
}

type RenderState = 'empty' | 'loading' | 'rendering' | 'rendered' | 'error';

interface MermaidRendererProps {
  code: string | null;
  title?: string;
  isLoading?: boolean;
  onRetry?: () => void;
}

export default function MermaidRenderer({
  code,
  title,
  isLoading = false,
  onRetry,
}: MermaidRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const uniqueId = useId().replace(/:/g, '');
  const [renderState, setRenderState] = useState<RenderState>('empty');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    initMermaid();
  }, []);

  useEffect(() => {
    if (isLoading) {
      setRenderState('loading');
      return;
    }

    if (!code || code === 'UNSUPPORTED' || code === 'FALLBACK_CANVAS') {
      setRenderState('empty');
      setErrorMessage(null);
      return;
    }

    setRenderState('rendering');
    setErrorMessage(null);

    const renderDiagram = async () => {
      if (!containerRef.current) return;

      const diagramId = `mermaid-${uniqueId}`;

      try {
        const { svg } = await mermaid.render(diagramId, code);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
          setRenderState('rendered');
        }
      } catch (err: unknown) {
        console.error('Mermaid render error:', err);
        const msg = err instanceof Error ? err.message : '未知渲染错误';
        setErrorMessage(msg);
        setRenderState('error');
      }
    };

    renderDiagram();
  }, [code, isLoading, uniqueId]);

  // 空状态
  if (renderState === 'empty' && !isLoading) {
    return (
      <Card className="w-full min-h-[400px] border-dashed border-surface-light bg-surface-dark/50">
        <CardContent className="flex flex-col items-center justify-center h-[400px] gap-4 text-gray-500">
          <FileChartColumn className="w-16 h-16 text-gray-600" />
          <p className="text-lg">说出你的图表想法</p>
          <p className="text-sm text-gray-600">
            例如：「画一个用户登录的流程图」或「画一个订单流程的时序图」
          </p>
        </CardContent>
      </Card>
    );
  }

  // 加载状态
  if (renderState === 'loading' || renderState === 'rendering') {
    return (
      <Card className="w-full min-h-[400px] border-surface-light bg-[#1a1a2e]">
        <CardContent className="p-6">
          {title && <Skeleton className="h-6 w-48 mb-4" />}
          <Skeleton className="w-full h-[320px] rounded-lg" />
          <div className="flex items-center gap-2 mt-4">
            <div className="w-4 h-4 rounded-full bg-neon-green animate-pulse-dot" />
            <span className="text-sm text-gray-400">
              {renderState === 'loading' ? 'AI 思考中...' : '渲染图表中...'}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 渲染成功
  if (renderState === 'rendered') {
    return (
      <Card className="w-full min-h-[400px] border-surface-light bg-[#1a1a2e]">
        <CardContent className="p-6">
          {title && <h3 className="text-lg font-semibold text-neon-green mb-4">{title}</h3>}
          <div
            ref={containerRef}
            className="mermaid-container w-full overflow-auto max-h-[600px] flex justify-center"
          />
        </CardContent>
      </Card>
    );
  }

  // 渲染错误
  return (
    <Card className="w-full min-h-[400px] border-red-500/30 bg-[#1a1a2e]">
      <CardContent className="flex flex-col items-center justify-center h-[400px] gap-4">
        <AlertCircle className="w-12 h-12 text-red-400" />
        <div className="text-center">
          <p className="text-red-400 font-medium mb-1">图表渲染失败</p>
          <p className="text-sm text-gray-500 max-w-md">
            {errorMessage || 'Mermaid 代码存在语法错误，请重试'}
          </p>
        </div>
        {code && (
          <details className="w-full max-w-md">
            <summary className="text-sm text-gray-500 cursor-pointer hover:text-gray-400 flex items-center gap-1">
              <Code2 className="w-4 h-4" />
              查看原始代码
            </summary>
            <pre className="mt-2 p-3 bg-surface-dark rounded-lg text-xs text-gray-400 overflow-auto max-h-32">
              {code}
            </pre>
          </details>
        )}
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            重试
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
