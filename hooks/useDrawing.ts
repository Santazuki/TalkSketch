import { useRef, useCallback, useEffect } from 'react';
import { CanvasManager } from '@/lib/drawing/CanvasManager';
import type { DrawOptions } from '@/lib/types';

export function useDrawing(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const managerRef = useRef<CanvasManager | null>(null);

  useEffect(() => {
    if (canvasRef.current && !managerRef.current) {
      managerRef.current = new CanvasManager();
      managerRef.current.init(canvasRef.current.id || 'canvas');
    }
  }, [canvasRef]);

  const drawCircle = useCallback((x: number, y: number, radius: number, options?: DrawOptions) => {
    managerRef.current?.drawCircle(x, y, radius, options);
  }, []);

  const drawRectangle = useCallback(
    (x: number, y: number, width: number, height: number, options?: DrawOptions) => {
      managerRef.current?.drawRectangle(x, y, width, height, options);
    },
    []
  );

  const drawLine = useCallback(
    (x1: number, y1: number, x2: number, y2: number, options?: DrawOptions) => {
      managerRef.current?.drawLine(x1, y1, x2, y2, options);
    },
    []
  );

  const clear = useCallback(() => {
    managerRef.current?.clear();
  }, []);

  const undo = useCallback(() => {
    return managerRef.current?.undo() || false;
  }, []);

  const canUndo = useCallback(() => {
    return managerRef.current?.canUndo() || false;
  }, []);

  const setColor = useCallback((color: string) => {
    managerRef.current?.setColor(color);
  }, []);

  const getColor = useCallback(() => {
    return managerRef.current?.getColor() || '#000000';
  }, []);

  const setLineWidth = useCallback((width: number) => {
    managerRef.current?.setLineWidth(width);
  }, []);

  const getLineWidth = useCallback(() => {
    return managerRef.current?.getLineWidth() || 3;
  }, []);

  return {
    drawCircle,
    drawRectangle,
    drawLine,
    clear,
    undo,
    canUndo,
    setColor,
    getColor,
    setLineWidth,
    getLineWidth,
  };
}
