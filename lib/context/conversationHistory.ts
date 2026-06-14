import type { ConversationEntry } from '@/lib/types';

const MAX_ROUNDS = 10;

export class ConversationHistory {
  private entries: ConversationEntry[] = [];

  /** 添加用户消息 */
  addUserMessage(text: string): void {
    this.entries.push({
      role: 'user',
      content: text,
      timestamp: Date.now(),
    });
    this.trimHistory();
  }

  /** 添加助手成功响应 */
  addAssistantResponse(mermaidCode: string, title: string): void {
    this.entries.push({
      role: 'assistant',
      content: title || '图表已生成',
      timestamp: Date.now(),
      mermaidCode,
      title,
    });
    this.trimHistory();
  }

  /** 添加助手错误响应 */
  addAssistantError(error: string): void {
    this.entries.push({
      role: 'assistant',
      content: `错误: ${error}`,
      timestamp: Date.now(),
    });
    this.trimHistory();
  }

  /** 获取最近 N 轮对话（用于发送给 Agent API） */
  getRecentHistory(): ConversationEntry[] {
    // 返回最近 MAX_ROUNDS 轮的完整对话
    const rounds: ConversationEntry[] = [];
    let userCount = 0;

    // 从后往前数，找到最近 MAX_ROUNDS 轮
    for (let i = this.entries.length - 1; i >= 0; i--) {
      if (this.entries[i].role === 'user') {
        userCount++;
        if (userCount > MAX_ROUNDS) break;
      }
      rounds.unshift(this.entries[i]);
    }

    return rounds;
  }

  /** 获取全部历史 */
  getFullHistory(): ConversationEntry[] {
    return [...this.entries];
  }

  /** 清空历史 */
  clear(): void {
    this.entries = [];
  }

  /** 获取条目数量 */
  size(): number {
    return this.entries.length;
  }

  /** 修剪历史，保持滑动窗口 */
  private trimHistory(): void {
    // 计算完整的 user-assistant 轮数
    let rounds = 0;
    for (const entry of this.entries) {
      if (entry.role === 'user') rounds++;
    }

    // 如果超过最大轮数，从前面删除最早的轮次
    while (rounds > MAX_ROUNDS) {
      // 删除直到找到下一个 user 消息（删除一整轮）
      const firstUserIdx = this.entries.findIndex(e => e.role === 'user');
      if (firstUserIdx === -1) break;

      // 删除这个 user 消息
      this.entries.splice(firstUserIdx, 1);
      rounds--;

      // 如果下一个是 assistant，也删除
      if (this.entries.length > firstUserIdx && this.entries[firstUserIdx]?.role === 'assistant') {
        this.entries.splice(firstUserIdx, 1);
      }
    }
  }
}
