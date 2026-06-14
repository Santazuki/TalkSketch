'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Sparkles, MessageSquare } from 'lucide-react';
import AudioRecorder from '@/components/AudioRecorder';
import MermaidRenderer from '@/components/MermaidRenderer';
import StatusMessage from '@/components/StatusMessage';
import CostIndicator from '@/components/CostIndicator';
import CanvasArea, { type CanvasAreaHandle } from '@/components/CanvasArea';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConversationHistory } from '@/lib/context/conversationHistory';
import { CommandParser } from '@/lib/parser/CommandParser';
import { TTS } from '@/lib/speech/TTS';
import type { RecordingState, CostBreakdown, ConversationEntry } from '@/lib/types';
import { POSITIONS, SIZES } from '@/lib/utils/constants';
import { calcCostFromUsage, calcTokensFromUsage } from '@/lib/utils/costCalculator';

export default function Home() {
  // ========== 核心状态 ==========
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [mermaidCode, setMermaidCode] = useState<string | null>(null);
  const [mermaidTitle, setMermaidTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isCanvasVisible, setIsCanvasVisible] = useState(false);
  const [historyEntries, setHistoryEntries] = useState<ConversationEntry[]>([]);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [isAgentLoading, setIsAgentLoading] = useState(false);

  // ========== 费用状态 ==========
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown>({
    asrCalls: 0,
    agentCalls: 0,
    asrTokens: 0,
    agentTokens: 0,
    asrCost: 0,
    agentCost: 0,
    total: 0,
  });

  // ========== 持久化实例 ==========
  const historyRef = useRef<ConversationHistory>(new ConversationHistory());
  const ttsRef = useRef<TTS>(new TTS());
  const parserRef = useRef<CommandParser>(new CommandParser());
  const canvasRef = useRef<CanvasAreaHandle>(null);
  const pendingCanvasCommandRef = useRef<string | null>(null);
  const [canvasCommandSeq, setCanvasCommandSeq] = useState(0);

  const LS_KEYS = {
    mermaidCode: 'talksketch-mermaid-code',
    mermaidTitle: 'talksketch-mermaid-title',
    canvasImage: 'talksketch-canvas-image',
    canvasVisible: 'talksketch-canvas-visible',
    costBreakdown: 'talksketch-cost',
  } as const;

  // 页面加载时从 localStorage 恢复状态
  useEffect(() => {
    // 恢复对话历史
    const hasHistory = historyRef.current.load();
    if (hasHistory) {
      setHistoryEntries(historyRef.current.getFullHistory());
    }

    // 恢复 Mermaid
    const savedCode = localStorage.getItem(LS_KEYS.mermaidCode);
    const savedTitle = localStorage.getItem(LS_KEYS.mermaidTitle);
    if (savedCode) {
      setMermaidCode(savedCode);
      setMermaidTitle(savedTitle || '');
      setRecordingState('rendered');
    }

    // 恢复 Canvas
    const savedCanvas = localStorage.getItem(LS_KEYS.canvasImage);
    const savedVisible = localStorage.getItem(LS_KEYS.canvasVisible);
    if (savedVisible === 'true') {
      setIsCanvasVisible(true);
      if (savedCanvas) {
        pendingCanvasRestoreRef.current = savedCanvas;
        setCanvasCommandSeq(1); // 触发 useEffect 来恢复 canvas
      }
    }

    // 恢复费用
    const savedCost = localStorage.getItem(LS_KEYS.costBreakdown);
    if (savedCost) {
      try {
        setCostBreakdown(JSON.parse(savedCost));
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pendingCanvasRestoreRef = useRef<string | null>(null);

  // Canvas 挂载后执行绘图 / 恢复已保存图像
  useEffect(() => {
    if (canvasCommandSeq === 0) return;

    // 恢复模式：从 localStorage 加载已保存的 canvas 图像
    if (pendingCanvasRestoreRef.current) {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current?.getCanvas();
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.drawImage(img, 0, 0);
        }
      };
      img.src = pendingCanvasRestoreRef.current;
      pendingCanvasRestoreRef.current = null;
      return;
    }

    if (!isCanvasVisible) {
      setIsCanvasVisible(true);
      return;
    }
    const cmd = pendingCanvasCommandRef.current;
    if (!cmd) return;
    pendingCanvasCommandRef.current = null;
    requestAnimationFrame(() => {
      executeCanvasWithHistory(cmd);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasCommandSeq, isCanvasVisible]);

  // 持久化 Mermaid 代码
  useEffect(() => {
    if (mermaidCode && mermaidCode !== 'UNSUPPORTED' && mermaidCode !== 'FALLBACK_CANVAS') {
      localStorage.setItem(LS_KEYS.mermaidCode, mermaidCode);
      localStorage.setItem(LS_KEYS.mermaidTitle, mermaidTitle);
    }
  }, [mermaidCode, mermaidTitle]);

  // 持久化费用
  useEffect(() => {
    localStorage.setItem(LS_KEYS.costBreakdown, JSON.stringify(costBreakdown));
  }, [costBreakdown]);

  // 持久化 Canvas 可见性
  useEffect(() => {
    localStorage.setItem(LS_KEYS.canvasVisible, String(isCanvasVisible));
  }, [isCanvasVisible]);

  // TTS 静音状态
  const [isMuted, setIsMuted] = useState(false);

  // ========== TTS 辅助 ==========
  const speak = useCallback(
    (text: string) => {
      if (!isMuted) {
        ttsRef.current.speak(text);
      }
    },
    [isMuted]
  );

  const toggleMute = useCallback(() => {
    const muted = !isMuted;
    setIsMuted(muted);
    ttsRef.current.setMuted(muted);
  }, [isMuted]);

  // ========== Canvas 兜底绘制 ==========
  const executeCommandOnCanvas = useCallback(
    (
      command: { type: string; params?: Record<string, unknown> },
      ctx: CanvasRenderingContext2D
    ) => {
      const p = command.params as
        | {
            position?: string;
            size?: string;
            color?: string | null;
            colorName?: string | null;
            width?: number;
            widthName?: string;
          }
        | undefined;
      switch (command.type) {
        case 'drawCircle':
          drawShape(ctx, p, 'circle');
          break;
        case 'drawRectangle':
          drawShape(ctx, p, 'rectangle');
          break;
        case 'drawLine':
          drawShape(ctx, p, 'line');
          break;
        case 'setColor': {
          const c = p?.color || '#000000';
          setCurrentColor(c);
          setError(null);
          break;
        }
        case 'clear': {
          ctx.clearRect(0, 0, 800, 600);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, 800, 600);
          setError(null);
          break;
        }
        default:
          break;
      }
    },
    [setCurrentColor]
  );

  const executeCanvasCommands = useCallback(
    (text: string): boolean => {
      const canvas = canvasRef.current?.getCanvas();
      if (!canvas) return false;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;

      // 用 parseAll 支持复合指令拆分（如"画正方形，然后右边加圆形"）
      const commands = parserRef.current.parseAll(text);
      if (commands.length === 0) return false;

      for (const cmd of commands) {
        executeCommandOnCanvas(
          { type: cmd.type, params: cmd.params as Record<string, unknown> | undefined },
          ctx
        );
      }
      return true;
    },
    [executeCommandOnCanvas]
  );

  /** 在 Canvas 上绘制图形 */
  const drawShape = (
    ctx: CanvasRenderingContext2D,
    params:
      | {
          position?: string;
          size?: string;
          color?: string | null;
          colorName?: string | null;
          width?: number;
          widthName?: string;
        }
      | undefined,
    shape: 'circle' | 'rectangle' | 'line'
  ) => {
    const posKey = (params?.position as string) || 'center';
    const sizeKey = (params?.size as string) || 'medium';
    const pos = POSITIONS[posKey] || POSITIONS.center;
    const size = SIZES[sizeKey] || SIZES.medium;
    const x = 800 * pos.x;
    const y = 600 * pos.y;
    const color = (params?.color as string) || currentColor;

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;

    switch (shape) {
      case 'circle':
        ctx.beginPath();
        ctx.arc(x, y, size.circle, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 'rectangle':
        ctx.strokeRect(
          x - size.rectangle / 2,
          y - size.rectangle / 2,
          size.rectangle,
          size.rectangle
        );
        break;
      case 'line':
        ctx.beginPath();
        ctx.moveTo(x - size.line / 2, y);
        ctx.lineTo(x + size.line / 2, y);
        ctx.stroke();
        break;
    }

    // speak 由 executeCanvasWithHistory 统一处理
  };

  // ========== 记忆恢复：从历史中查找匹配的 Mermaid 代码 ==========
  const RECALL_KEYWORDS = [
    '看看',
    '回顾',
    '刚才',
    '之前',
    '上一个',
    '回忆',
    '查看',
    '显示',
    '回到',
    '最开始',
    '最早',
    '第一个',
    '以前',
    '上次',
    '刚刚',
  ];

  const tryRecallFromHistory = useCallback(
    (text: string): boolean => {
      const hasRecall = RECALL_KEYWORDS.some(kw => text.includes(kw));
      // 也检测数字编号："第1个""第一个图""第2张"
      const numMatch = text.match(/第\s*(\d+|[一二三四五六七八九十])\s*([个张幅次])/);
      if (!hasRecall && !numMatch) return false;

      const history = historyRef.current.getFullHistory();
      // 收集候选（有 Mermaid 代码的助手条目 + 关联用户消息）
      const candidates: { entry: ConversationEntry; userText: string }[] = [];
      for (let i = 0; i < history.length; i++) {
        if (history[i].role === 'assistant' && history[i].mermaidCode) {
          let userText = '';
          for (let j = i - 1; j >= 0; j--) {
            if (history[j].role === 'user') {
              userText = history[j].content;
              break;
            }
          }
          candidates.push({ entry: history[i], userText });
        }
      }
      if (candidates.length === 0) return false;

      let targetIdx = -1;

      // 数字编号优先："第2个" → candidates[1]
      if (numMatch) {
        const numStr = numMatch[1];
        const numMap: Record<string, number> = {
          一: 1,
          二: 2,
          三: 3,
          四: 4,
          五: 5,
          六: 6,
          七: 7,
          八: 8,
          九: 9,
          十: 10,
        };
        const n = numMap[numStr] ?? parseInt(numStr, 10);
        if (n >= 1 && n <= candidates.length) targetIdx = n - 1;
      }

      // 文字匹配作为备选
      if (targetIdx < 0) {
        // 提取查询关键词
        const stopWords = [
          ...RECALL_KEYWORDS,
          '画的',
          '那个',
          '一个',
          '的',
          '一下',
          '下',
          '给我',
          '帮我',
          '图',
        ];
        let query = text;
        stopWords.forEach(w => {
          query = query.replace(w, '');
        });
        query = query.trim();

        // "最开始/最早"→第一个，否则默认最近
        targetIdx = text.includes('最开始') || text.includes('最早') ? 0 : candidates.length - 1;

        if (query.length > 0) {
          let bestScore = 0;
          candidates.forEach((c, i) => {
            const target = (c.entry.title || '') + ' ' + c.userText;
            let score = 0;
            for (const ch of query) {
              if (target.includes(ch)) score++;
            }
            if (target.includes(query)) score += query.length * 3;
            if ((c.entry.title || '').includes(query)) score += query.length * 5;
            if (score > bestScore) {
              bestScore = score;
              targetIdx = i;
            }
          });
        }
      }

      if (targetIdx < 0 || targetIdx >= candidates.length) return false;
      const { entry } = candidates[targetIdx];

      // 恢复图表（不重复写入历史——只记录一条查看记录）
      setMermaidCode(entry.mermaidCode!);
      setMermaidTitle(entry.title || '');
      setRecordingState('rendered');
      setIsAgentLoading(false);
      setIsCanvasVisible(false);
      setError(null);
      speak(`已查看：${entry.title || `第${targetIdx + 1}个图表`}`);
      // 只在历史中追加一条轻量查看记录，不重复复制代码
      historyRef.current.addUserMessage(text);
      historyRef.current.addAssistantResponse(
        entry.mermaidCode!,
        `↳ ${entry.title || `第${targetIdx + 1}个图表`}`
      );
      setHistoryEntries(historyRef.current.getFullHistory());
      return true;
    },
    [speak]
  );

  /** 点击历史条目恢复 Mermaid */
  const handleHistoryClick = useCallback(
    (entry: ConversationEntry) => {
      if (entry.role === 'assistant' && entry.mermaidCode) {
        setMermaidCode(entry.mermaidCode);
        setMermaidTitle(entry.title || '');
        setRecordingState('rendered');
        setError(null);
        speak('已切换到该图表');
      }
    },
    [speak]
  );

  // ========== 核心流程: 收到识别文本 ==========
  const handleTranscript = useCallback(
    async (text: string) => {
      setTranscript(text);

      // 记忆恢复预检：如果是"看看之前"类指令，直接从缓存取
      if (tryRecallFromHistory(text)) return;

      setRecordingState('agent-thinking');
      setIsAgentLoading(true);
      setError(null);

      // 添加用户消息到历史
      historyRef.current.addUserMessage(text);
      setHistoryEntries(historyRef.current.getFullHistory());

      // TTS 播报识别结果
      speak(`您说的是：${text}`);

      try {
        const history = historyRef.current.getRecentHistory();
        // 去掉刚添加的用户消息（因为 API 接收的是 history + 当前 text）
        const historyWithoutLatest = history.slice(0, -1);

        const res = await fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, history: historyWithoutLatest }),
        });

        const data = await res.json();

        if (!res.ok || data.code !== 0) {
          // Agent API 失败 → 回退到规则引擎
          handleFallbackToCanvas(text);
          return;
        }

        // 更新费用统计（基于 API 返回的实际 token 消耗）
        const agentTokens = calcTokensFromUsage(data.usage);
        const agentCost = calcCostFromUsage(data.usage);
        setCostBreakdown(prev => ({
          ...prev,
          agentCalls: prev.agentCalls + 1,
          agentTokens: prev.agentTokens + agentTokens,
          agentCost: prev.agentCost + agentCost,
          total: prev.total + agentCost,
        }));

        if (data.error === 'fallback_canvas') {
          // Agent 判断应该用 Canvas 兜底
          handleFallbackToCanvas(text);
          return;
        }

        if (data.error === 'not_supported' || data.mermaidCode === 'UNSUPPORTED') {
          // 不支持 → 尝试规则引擎
          handleFallbackToCanvas(text);
          return;
        }

        // 成功的 Mermaid 代码
        const code: string = data.mermaidCode;
        const title: string = data.title || '';

        setMermaidCode(code);
        setMermaidTitle(title);
        setRecordingState('rendered');
        setIsAgentLoading(false);
        // 不再隐藏 Canvas — 保留用户之前的绘图内容

        // 添加助手响应到历史
        historyRef.current.addAssistantResponse(code, title);
        setHistoryEntries(historyRef.current.getFullHistory());

        speak(title || '图表已生成');
        setError(null);
      } catch {
        // 网络错误 → 回退到规则引擎
        handleFallbackToCanvas(text);
      }
    },
    [speak]
  );

  /** 执行 Canvas 绘制 + 历史记录（供 useEffect 延迟调用） */
  const executeCanvasWithHistory = useCallback(
    (text: string) => {
      const ok = executeCanvasCommands(text);
      if (ok) {
        // 保存 Canvas 到 localStorage
        try {
          const dataUrl = canvasRef.current?.getCanvas()?.toDataURL('image/png');
          if (dataUrl) localStorage.setItem(LS_KEYS.canvasImage, dataUrl);
        } catch {
          /* ignore */
        }

        historyRef.current.addAssistantResponse('FALLBACK_CANVAS', '基础绘图模式');
        setHistoryEntries(historyRef.current.getFullHistory());
        speak('使用基础绘图模式');
        setError(null);
        setRecordingState('idle');
      } else {
        setError('无法匹配基础绘图指令。请尝试说"画一个圆形"、"画一个方块"或"画一条线"');
        historyRef.current.addAssistantError('not_supported');
        setHistoryEntries(historyRef.current.getFullHistory());
        speak('抱歉，无法处理该指令');
      }
    },
    [executeCanvasCommands, speak]
  );

  /** 回退到 Canvas 规则引擎 */
  const handleFallbackToCanvas = useCallback((text: string) => {
    setRecordingState('error');
    setIsAgentLoading(false);
    // 存入 ref + 递增序号，由 useEffect 在 Canvas DOM 挂载后执行
    pendingCanvasCommandRef.current = text;
    setCanvasCommandSeq(n => n + 1);
  }, []);

  /** Agent 重试 */
  const handleRetry = useCallback(() => {
    if (transcript) {
      handleTranscript(transcript);
    }
  }, [transcript, handleTranscript]);

  // ========== ASR 状态回调 ==========
  const handleTranscribingStart = useCallback(() => {
    setRecordingState('transcribing');
    setIsCanvasVisible(false);
  }, []);

  const handleTranscribingEnd = useCallback(() => {
    // ASR 结束，等待 Agent 调用
  }, []);

  // ========== ASR 费用（基于 API 实际 token 消耗） ==========
  const handleAsrComplete = useCallback((usage: Record<string, number> | null) => {
    const tokens = calcTokensFromUsage(usage);
    const cost = calcCostFromUsage(usage);
    setCostBreakdown(prev => ({
      ...prev,
      asrCalls: prev.asrCalls + 1,
      asrTokens: prev.asrTokens + tokens,
      asrCost: prev.asrCost + cost,
      total: prev.total + cost,
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col">
      {/* ======== Header ======== */}
      <header className="border-b border-surface-light bg-[#1a1a2e]/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-neon-green" />
            <div>
              <h1 className="text-xl font-bold text-neon-green neon-text-green">TalkSketch</h1>
              <p className="text-xs text-gray-500">AI 语音图表工具</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            title={isMuted ? '取消静音' : '静音'}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-gray-500" />
            ) : (
              <Volume2 className="w-5 h-5 text-neon-blue" />
            )}
          </Button>
        </div>
      </header>

      {/* ======== Main Content ======== */}
      <div className="flex flex-col lg:flex-row gap-4 p-4 max-w-[1400px] mx-auto w-full flex-1">
        {/* ======== Left: Mermaid Display (70%) ======== */}
        <main className="lg:w-[70%] flex flex-col gap-4">
          <MermaidRenderer
            code={mermaidCode}
            title={mermaidTitle}
            isLoading={isAgentLoading}
            onRetry={handleRetry}
          />

          {/* Canvas 兜底区域 */}
          <CanvasArea
            ref={canvasRef}
            visible={isCanvasVisible}
            onClose={() => setIsCanvasVisible(false)}
          />
        </main>

        {/* ======== Right: Control Panel (30%) ======== */}
        <aside className="lg:w-[30%] flex flex-col gap-4">
          {/* 录音按钮区 */}
          <Card className="border-surface-light bg-[#1a1a2e]">
            <CardContent className="p-6 flex justify-center">
              <AudioRecorder
                onTranscript={handleTranscript}
                onTranscribingStart={handleTranscribingStart}
                onTranscribingEnd={handleTranscribingEnd}
                onAsrComplete={handleAsrComplete}
                disabled={recordingState === 'agent-thinking'}
              />
            </CardContent>
          </Card>

          {/* 状态信息 */}
          <StatusMessage
            state={recordingState}
            transcript={transcript}
            title={mermaidTitle}
            error={error || undefined}
          />

          {/* 费用统计 */}
          <CostIndicator costBreakdown={costBreakdown} />

          {/* 对话历史 */}
          <Card className="border-surface-light bg-[#1a1a2e] flex-1">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-gray-500" />
                <h3 className="text-sm font-medium text-gray-400">对话历史</h3>
                <span className="text-xs text-gray-600 ml-auto">{historyEntries.length} 条</span>
              </div>
              <ScrollArea className="h-48">
                {historyEntries.length === 0 ? (
                  <p className="text-xs text-gray-600 text-center py-4">暂无对话记录</p>
                ) : (
                  <div className="space-y-2">
                    {historyEntries.map((entry, i) => (
                      <div
                        key={i}
                        onClick={() => handleHistoryClick(entry)}
                        className={`text-xs p-2 rounded-lg animate-fade-in ${
                          entry.role === 'user'
                            ? 'bg-surface-light/50 text-gray-300'
                            : entry.mermaidCode
                              ? 'bg-neon-green/10 text-neon-green cursor-pointer hover:bg-neon-green/20 transition-colors'
                              : 'bg-neon-green/10 text-neon-green'
                        }`}
                        title={
                          entry.role === 'assistant' && entry.mermaidCode
                            ? '点击查看此图表'
                            : undefined
                        }
                      >
                        <span className="font-medium opacity-70">
                          {entry.role === 'user' ? '你' : 'AI'}:
                        </span>{' '}
                        <span>{entry.content}</span>
                        {(() => {
                          if (entry.role !== 'assistant' || !entry.mermaidCode) return null;
                          let num = 0;
                          for (let k = 0; k <= i; k++) {
                            if (
                              historyEntries[k].role === 'assistant' &&
                              historyEntries[k].mermaidCode
                            )
                              num++;
                          }
                          return (
                            <span
                              className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-neon-green/30 text-neon-green text-[10px] font-bold ml-1"
                              title={`图表 #${num}`}
                            >
                              {num}
                            </span>
                          );
                        })()}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* ======== Footer ======== */}
      <footer className="border-t border-surface-light bg-[#1a1a2e]/50">
        <div className="max-w-[1400px] mx-auto px-6 py-3 text-center text-xs text-gray-600">
          TalkSketch · 纯语音控制 · 基于 MIMO-v2.5 多模态大模型 · Token Plan 会员
        </div>
      </footer>
    </div>
  );
}
