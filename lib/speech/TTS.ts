// 文本转语音封装
export class TTS {
  private synthesis: SpeechSynthesis;

  constructor() {
    this.synthesis = window.speechSynthesis;
  }

  // 播报文本
  speak(text: string, options?: { rate?: number; pitch?: number }): void {
    if (!this.synthesis) {
      console.warn('浏览器不支持语音合成');
      return;
    }

    // 取消之前的播报
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = options?.rate ?? 1.2;
    utterance.pitch = options?.pitch ?? 1.0;

    this.synthesis.speak(utterance);
  }

  // 停止播报
  stop(): void {
    this.synthesis.cancel();
  }
}
