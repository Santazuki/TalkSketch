import { HistoryManager } from './history';
import type { DrawOptions } from '../types';

export class CanvasManager {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private history: HistoryManager;
  private currentColor = '#000000';
  private currentLineWidth = 3;

  constructor() {
    this.history = new HistoryManager();
  }

  // 初始化 Canvas
  init(canvasId: string): void {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) {
      throw new Error(`Canvas element with id '${canvasId}' not found`);
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    if (!this.ctx) {
      throw new Error('无法获取 Canvas 2D 上下文');
    }

    this.saveState();
  }

  // 保存当前状态
  private saveState(): void {
    if (!this.ctx || !this.canvas) return;
    const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    this.history.push(imageData);
  }

  // 绘制线条
  drawLine(x1: number, y1: number, x2: number, y2: number, options?: DrawOptions): void {
    if (!this.ctx) return;

    this.ctx.beginPath();
    this.ctx.strokeStyle = options?.color || this.currentColor;
    this.ctx.lineWidth = options?.lineWidth || this.currentLineWidth;
    this.ctx.lineCap = 'round';
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
    this.saveState();
  }

  // 绘制圆形
  drawCircle(x: number, y: number, radius: number, options?: DrawOptions): void {
    if (!this.ctx) return;

    this.ctx.beginPath();
    this.ctx.strokeStyle = options?.color || this.currentColor;
    this.ctx.lineWidth = options?.lineWidth || this.currentLineWidth;
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);

    if (options?.fill) {
      this.ctx.fillStyle = options.color || this.currentColor;
      this.ctx.fill();
    } else {
      this.ctx.stroke();
    }
    this.saveState();
  }

  // 绘制矩形
  drawRectangle(
    x: number,
    y: number,
    width: number,
    height: number,
    options?: DrawOptions
  ): void {
    if (!this.ctx) return;

    this.ctx.strokeStyle = options?.color || this.currentColor;
    this.ctx.lineWidth = options?.lineWidth || this.currentLineWidth;

    if (options?.fill) {
      this.ctx.fillStyle = options.color || this.currentColor;
      this.ctx.fillRect(x, y, width, height);
    } else {
      this.ctx.strokeRect(x, y, width, height);
    }
    this.saveState();
  }

  // 清空画布
  clear(): void {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.history.clear();
    this.saveState();
  }

  // 撤销操作
  undo(): boolean {
    if (!this.ctx) return false;

    const previousState = this.history.pop();
    if (previousState) {
      this.ctx.putImageData(previousState, 0, 0);
      return true;
    }
    return false;
  }

  // 设置颜色
  setColor(color: string): void {
    this.currentColor = color;
  }

  // 设置线宽
  setLineWidth(width: number): void {
    this.currentLineWidth = width;
  }

  // 获取当前颜色
  getColor(): string {
    return this.currentColor;
  }

  // 获取当前线宽
  getLineWidth(): number {
    return this.currentLineWidth;
  }

  // 检查是否可撤销
  canUndo(): boolean {
    return this.history.canUndo();
  }

  // 获取 Canvas 尺寸
  getSize(): { width: number; height: number } {
    return {
      width: this.canvas?.width || 0,
      height: this.canvas?.height || 0,
    };
  }
}
