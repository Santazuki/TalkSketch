import type { ConversationEntry } from '@/lib/types';

const MAX_ROUNDS = 10;
const STORAGE_KEY = 'talksketch-history';

export class ConversationHistory {
  private entries: ConversationEntry[] = [];

  /** 从 localStorage 恢复 */
  load(): boolean {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.entries = JSON.parse(raw);
        return this.entries.length > 0;
      }
    } catch {
      /* ignore */
    }
    return false;
  }

  /** 持久化到 localStorage */
  save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
    } catch {
      /* quota exceeded, ignore */
    }
  }

  /** 添加用户消息 */
  addUserMessage(text: string): void {
    this.entries.push({
      role: 'user',
      content: text,
      timestamp: Date.now(),
    });
    this.trimHistory();
    this.save();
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
    this.save();
  }

  /** 添加助手错误响应 */
  addAssistantError(error: string): void {
    this.entries.push({
      role: 'assistant',
      content: `错误: ${error}`,
      timestamp: Date.now(),
    });
    this.trimHistory();
    this.save();
  }

  /** 获取最近 N 轮对话（用于发送给 Agent API） */
  getRecentHistory(): ConversationEntry[] {
    const rounds: ConversationEntry[] = [];
    let userCount = 0;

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
    this.save();
  }

  /** 获取条目数量 */
  size(): number {
    return this.entries.length;
  }

  /** 修剪历史，保持滑动窗口 */
  private trimHistory(): void {
    let rounds = 0;
    for (const entry of this.entries) {
      if (entry.role === 'user') rounds++;
    }

    while (rounds > MAX_ROUNDS) {
      const firstUserIdx = this.entries.findIndex(e => e.role === 'user');
      if (firstUserIdx === -1) break;

      this.entries.splice(firstUserIdx, 1);
      rounds--;

      if (this.entries.length > firstUserIdx && this.entries[firstUserIdx]?.role === 'assistant') {
        this.entries.splice(firstUserIdx, 1);
      }
    }
  }
}
