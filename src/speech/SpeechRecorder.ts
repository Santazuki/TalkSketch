// 语音识别封装
export class SpeechRecorder {
  private recognition: InstanceType<typeof SpeechRecognition> | null = null;
  private isRecording = false;

  constructor() {
    this.init();
  }

  // 初始化语音识别
  private init(): void {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      throw new Error('浏览器不支持语音识别');
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      (window as Window & { webkitSpeechRecognition: typeof SpeechRecognition })
        .webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'zh-CN';
  }

  // 开始录音
  start(onResult: (transcript: string) => void, onError?: (error: string) => void): void {
    if (!this.recognition) {
      onError?.('语音识别未初始化');
      return;
    }

    if (this.isRecording) {
      return;
    }

    this.isRecording = true;

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[0][0].transcript;
      onResult(result);
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      this.isRecording = false;
      onError?.(`识别错误: ${event.error}`);
    };

    this.recognition.onend = () => {
      this.isRecording = false;
    };

    try {
      this.recognition.start();
    } catch {
      this.isRecording = false;
      onError?.('无法启动语音识别');
    }
  }

  // 停止录音
  stop(): void {
    if (this.recognition && this.isRecording) {
      this.recognition.stop();
      this.isRecording = false;
    }
  }

  // 检查是否正在录音
  isActive(): boolean {
    return this.isRecording;
  }
}
