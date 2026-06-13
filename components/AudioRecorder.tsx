'use client';

import { useState, useCallback } from 'react';

interface AudioRecorderProps {
  onTranscript: (text: string) => void;
}

export default function AudioRecorder({ onTranscript }: AudioRecorderProps) {
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('浏览器不支持语音识别，请使用 Chrome 或 Edge');
      return;
    }

    const SpeechRecognition =
      (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setRecognizedText(transcript);
      onTranscript(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      alert('语音识别失败，请重试');
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  }, [onTranscript]);

  return (
    <div style={{ marginBottom: '20px' }}>
      <button
        onClick={startListening}
        disabled={isListening}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          backgroundColor: isListening ? '#ccc' : '#007bff',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          cursor: isListening ? 'not-allowed' : 'pointer',
        }}
      >
        {isListening ? '正在识别...' : '按住说话'}
      </button>
      {recognizedText && (
        <p style={{ marginTop: '10px', color: '#333' }}>识别结果: {recognizedText}</p>
      )}
    </div>
  );
}
