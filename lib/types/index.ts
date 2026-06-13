// 类型定义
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
