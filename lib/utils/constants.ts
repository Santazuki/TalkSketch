import type { PositionPercent, Size } from '@/lib/types';

// 颜色映射
export const COLORS: Record<string, string> = {
  红色: '#FF0000',
  红: '#FF0000',
  蓝色: '#0000FF',
  蓝: '#0000FF',
  绿色: '#00FF00',
  绿: '#00FF00',
  黄色: '#FFFF00',
  黄: '#FFFF00',
  黑色: '#000000',
  黑: '#000000',
  白色: '#FFFFFF',
  白: '#FFFFFF',
  紫色: '#800080',
  紫: '#800080',
  橙色: '#FFA500',
  橙: '#FFA500',
};

// 尺寸定义
export const SIZES: Record<string, Size> = {
  small: { circle: 30, rectangle: 50, line: 100 },
  medium: { circle: 60, rectangle: 100, line: 200 },
  large: { circle: 100, rectangle: 150, line: 300 },
};

// 线宽定义
export const LINE_WIDTHS: Record<string, number> = {
  细: 1,
  中: 3,
  粗: 6,
};

// 位置定义（百分比）
export const POSITIONS: Record<string, PositionPercent> = {
  center: { x: 0.5, y: 0.5 },
  left: { x: 0.25, y: 0.5 },
  right: { x: 0.75, y: 0.5 },
  top: { x: 0.5, y: 0.25 },
  bottom: { x: 0.5, y: 0.75 },
};

// 图形关键词
export const SHAPES: Record<string, string[]> = {
  line: ['线', '直线', '线条'],
  circle: ['圆', '圆形', '圆圈'],
  rectangle: ['方块', '矩形', '正方形', '长方形'],
};

// 动作关键词
export const ACTIONS: Record<string, string[]> = {
  clear: ['清空', '清除', '删除全部'],
  undo: ['撤销', '后退', '退回'],
};

// 默认配置
export const DEFAULT_CONFIG = {
  color: '#000000',
  lineWidth: 3,
  canvasWidth: 800,
  canvasHeight: 600,
};
