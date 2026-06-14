'use client';

import { useCallback, useEffect, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMediaRecorder } from '@/hooks/useMediaRecorder';

interface AudioRecorderProps {
  onTranscript: (text: string) => void;
  onTranscribingStart: () => void;
  onTranscribingEnd: () => void;
  onAsrComplete?: (usage: Record<string, number> | null) => void;
  disabled?: boolean;
}

export default function AudioRecorder({
  onTranscript,
  onTranscribingStart,
  onTranscribingEnd,
  onAsrComplete,
  disabled = false,
}: AudioRecorderProps) {
  const { startRecording, stopRecording, isRecording, recordingDuration, error, hasPermission } =
    useMediaRecorder();
  const [statusText, setStatusText] = useState('点击按钮开始录音');

  useEffect(() => {
    if (error) {
      setStatusText(error);
    }
  }, [error]);

  const formatDuration = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // 自动在 30 秒时停止
  useEffect(() => {
    if (recordingDuration >= 30 && isRecording) {
      handleStopRecording();
    }
  }, [recordingDuration, isRecording]);

  const handleStartRecording = useCallback(async () => {
    setStatusText('准备录音...');
    await startRecording();
    setStatusText('正在聆听...');
  }, [startRecording]);

  const handleStopRecording = useCallback(async () => {
    if (!isRecording) return;

    setStatusText('正在识别语音...');
    onTranscribingStart();

    const base64Audio = await stopRecording();
    if (!base64Audio) {
      setStatusText('录音数据为空，请重试');
      onTranscribingEnd();
      return;
    }

    try {
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio: base64Audio }),
      });

      const data = await res.json();

      if (!res.ok || data.code !== 0) {
        setStatusText(data.message || '语音识别失败');
        onTranscribingEnd();
        return;
      }

      const text: string = data.text;
      if (text) {
        setStatusText(`识别结果: ${text}`);
        onAsrComplete?.(data.usage || null);
        onTranscript(text);
      } else {
        setStatusText('未能识别出文本，请重试');
      }
    } catch {
      setStatusText('网络错误，请检查网络连接');
    } finally {
      onTranscribingEnd();
    }
  }, [
    isRecording,
    stopRecording,
    onTranscribingStart,
    onTranscribingEnd,
    onAsrComplete,
    onTranscript,
  ]);

  const handleClick = useCallback(() => {
    if (disabled) return;
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  }, [disabled, isRecording, handleStartRecording, handleStopRecording]);

  // 权限检查状态
  if (hasPermission === false && !isRecording) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500/50 flex items-center justify-center">
            <Mic className="w-8 h-8 text-red-400" />
          </div>
        </div>
        <p className="text-sm text-red-400 text-center">{error || '请授权麦克风以使用语音功能'}</p>
        <Button variant="outline" size="sm" onClick={handleStartRecording} disabled={disabled}>
          授权麦克风
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* 录音按钮 */}
      <button
        onClick={handleClick}
        disabled={disabled}
        className="relative group focus:outline-none"
        aria-label={isRecording ? '停止录音' : '开始录音'}
      >
        {/* 脉冲光环（录音时显示） */}
        {isRecording && (
          <>
            <div className="absolute inset-0 w-20 h-20 rounded-full bg-neon-green/20 animate-pulse-ring" />
            <div
              className="absolute inset-[-8px] w-[112px] h-[112px] rounded-full border-2 border-neon-green/30 animate-pulse-ring"
              style={{ animationDelay: '0.5s' }}
            />
          </>
        )}

        {/* 主按钮 */}
        <div
          className={`
            relative w-20 h-20 rounded-full flex items-center justify-center
            transition-all duration-300 cursor-pointer
            ${
              isRecording
                ? 'bg-neon-green neon-glow-green scale-110'
                : 'bg-surface-light border-2 border-neon-green/60 hover:border-neon-green hover:neon-glow-green'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isRecording ? (
            <Square className="w-7 h-7 text-surface-dark" />
          ) : (
            <Mic className="w-8 h-8 text-neon-green" />
          )}
        </div>
      </button>

      {/* 状态和时长 */}
      <div className="text-center">
        {isRecording && (
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse-dot" />
            <span className="text-neon-green font-mono text-lg">
              {formatDuration(recordingDuration)}
            </span>
            <span className="text-xs text-gray-500">/ 0:30</span>
          </div>
        )}
        <p
          className={`text-sm ${isRecording ? 'text-neon-green' : error ? 'text-red-400' : 'text-gray-400'}`}
        >
          {statusText}
        </p>
      </div>
    </div>
  );
}
