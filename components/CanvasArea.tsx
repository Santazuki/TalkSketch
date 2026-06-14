'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { X, Undo2, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface CanvasAreaProps {
  visible: boolean;
  onClose: () => void;
  width?: number;
  height?: number;
}

export interface CanvasAreaHandle {
  getCanvas: () => HTMLCanvasElement | null;
  getContext: () => CanvasRenderingContext2D | null;
}

const CanvasArea = forwardRef<CanvasAreaHandle, CanvasAreaProps>(
  ({ visible, onClose, width = 800, height = 600 }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current,
      getContext: () => canvasRef.current?.getContext('2d') || null,
    }));

    // 仅在首次挂载时填充白色背景
    const didInit = useRef(false);
    useEffect(() => {
      if (!didInit.current && canvasRef.current) {
        didInit.current = true;
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
        }
      }
    }, [width, height]);

    if (!visible) return null;

    return (
      <Card className="border-neon-green/30 bg-[#1a1a2e] animate-slide-up">
        <CardContent className="p-4">
          {/* 标题栏 */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-medium text-neon-green flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse-dot" />
                基础绘图模式（规则引擎）
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Agent 不可用，使用离线规则引擎处理基础绘图指令
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                title="撤销"
                onClick={() => {}}
              >
                <Undo2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                title="清空"
                onClick={() => {
                  const ctx = canvasRef.current?.getContext('2d');
                  if (ctx) {
                    ctx.clearRect(0, 0, width, height);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, width, height);
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              className="border border-surface-light rounded-lg max-w-full h-auto"
            />
          </div>
        </CardContent>
      </Card>
    );
  }
);

CanvasArea.displayName = 'CanvasArea';

export default CanvasArea;
