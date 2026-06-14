import type { RecordingState } from '@/lib/types';

const STATUS_MESSAGES: Record<RecordingState, string> = {
  idle: '',
  recording: '正在聆听',
  transcribing: '正在识别语音',
  'agent-thinking': '正在思考如何绘制',
  rendering: '正在渲染图表',
  rendered: '图表已生成',
  error: '出现错误，请重试',
};

/**
 * 文本转语音封装
 */
export class TTS {
  private synthesis: SpeechSynthesis;
  private _muted = false;
  private _isSpeaking = false;

  constructor() {
    this.synthesis =
      typeof window !== 'undefined' ? window.speechSynthesis : ({} as SpeechSynthesis);
  }

  /** 播报文本 */
  speak(text: string, options?: { rate?: number; pitch?: number }): void {
    if (this._muted || typeof window === 'undefined' || !this.synthesis) return;

    // 取消之前的播报
    this.synthesis.cancel();
    this._isSpeaking = false;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = options?.rate ?? 1.2;
    utterance.pitch = options?.pitch ?? 1.0;

    utterance.onstart = () => {
      this._isSpeaking = true;
    };
    utterance.onend = () => {
      this._isSpeaking = false;
    };
    utterance.onerror = () => {
      this._isSpeaking = false;
    };

    this.synthesis.speak(utterance);
  }

  /** 根据状态播报 */
  speakStatus(state: RecordingState): void {
    const msg = STATUS_MESSAGES[state];
    if (msg) {
      this.speak(msg);
    }
  }

  /** 停止播报 */
  stop(): void {
    if (typeof window !== 'undefined' && this.synthesis) {
      this.synthesis.cancel();
      this._isSpeaking = false;
    }
  }

  /** 设置静音 */
  setMuted(muted: boolean): void {
    this._muted = muted;
    if (muted) this.stop();
  }

  /** 检查是否静音 */
  isMuted(): boolean {
    return this._muted;
  }

  /** 检查是否正在播报 */
  isSpeaking(): boolean {
    return this._isSpeaking;
  }
}

/** 静态播报方法（无需实例化） */
export function speak(text: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = 1.2;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}
