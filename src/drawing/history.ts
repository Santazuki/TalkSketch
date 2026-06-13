// 历史记录管理
export class HistoryManager {
  private history: ImageData[] = [];
  private readonly maxHistory = 20;

  // 保存状态
  push(imageData: ImageData): void {
    this.history.push(imageData);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  // 获取上一个状态
  pop(): ImageData | null {
    if (this.history.length <= 1) {
      return null;
    }
    this.history.pop();
    return this.history[this.history.length - 1];
  }

  // 清空历史
  clear(): void {
    this.history = [];
  }

  // 检查是否可以撤销
  canUndo(): boolean {
    return this.history.length > 1;
  }

  // 获取历史记录数量
  size(): number {
    return this.history.length;
  }
}
