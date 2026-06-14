'use client';

import { useCallback, useEffect, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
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
  const {
    startListening,
    stopListening,
    pauseListening,
    resumeListening,
    isRecording,
    isSpeaking,
    isPaused,
    recordingDuration,
    error,
    hasPermission,
    onTranscribed,
  } = useMediaRecorder();
  const [statusText, setStatusText] = useState('正在请求麦克风...');
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(true);
    startListening();
  }, []);

  const VOICE_STOP = ['结束', '停止', '暂停', '关闭', '别听'];
  const VOICE_START = ['开始', '继续', '恢复', '打开'];

  // 注册转录回调 — 拦截语音控制指令
  useEffect(() => {
    onTranscribed(async (text: string) => {
      console.log('[VoiceControl] ASR text:', text);
      // 检测语音控制指令（宽松匹配：包含"结束/停止"且文本较短）
      const isStop = text.length <= 10 && VOICE_STOP.some(kw => text.includes(kw));
      const isStart = text.length <= 10 && VOICE_START.some(kw => text.includes(kw));
      if (isStop) {
        console.log('[VoiceControl] PAUSE triggered');
        pauseListening();
        setStatusText('录音已暂停 — 说"开始录音"恢复');
        return;
      }
      if (isStart) {
        console.log('[VoiceControl] RESUME triggered');
        resumeListening();
        setStatusText('录音已恢复 — 持续监听中...');
        return;
      }
      // 正常内容 → 传给 Agent
      onTranscribingStart();
      onAsrComplete?.(null);
      onTranscript(text);
      onTranscribingEnd();
    });
  }, [
    onTranscribed,
    onTranscript,
    onTranscribingStart,
    onTranscribingEnd,
    onAsrComplete,
    pauseListening,
    resumeListening,
  ]);

  useEffect(() => {
    if (error) setStatusText(error);
  }, [error]);

  useEffect(() => {
    let ctrlTimer: ReturnType<typeof setTimeout> | null = null;
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' && !e.repeat && !ctrlTimer) {
        ctrlTimer = setTimeout(() => {
          ctrlTimer = null;
        }, 400);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'Control' && ctrlTimer) {
        clearTimeout(ctrlTimer);
        ctrlTimer = null;
        e.preventDefault();
        if (active) {
          stopListening();
          setActive(false);
        } else {
          setActive(true);
          startListening();
        }
      }
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [active, startListening, stopListening]);

  // 更新状态文字
  useEffect(() => {
    if (!active) {
      setStatusText(hasPermission === false ? '麦克风未授权' : '点击授权麦克风');
    } else if (isPaused) {
      setStatusText('录音已暂停');
    } else if (disabled) {
      setStatusText('AI 处理中...');
    } else if (isRecording && isSpeaking) {
      setStatusText('检测到语音...');
    } else if (isRecording && !isSpeaking) {
      setStatusText('正在聆听...');
    } else {
      setStatusText('持续监听中...');
    }
  }, [active, isRecording, isSpeaking, isPaused, disabled, hasPermission]);

  const formatDuration = (s: number) =>
    `${Math.floor(s / 60)
      .toString()
      .padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const handleToggle = useCallback(async () => {
    if (active) {
      stopListening();
      setActive(false);
    } else {
      setActive(true);
      await startListening();
    }
  }, [active, startListening, stopListening]);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* 主按钮 */}
      <button
        onClick={handleToggle}
        className="relative group focus:outline-none"
        aria-label={active ? '关闭麦克风' : '开启麦克风'}
      >
        {active && isRecording && isSpeaking && (
          <>
            <div className="absolute inset-0 w-20 h-20 rounded-full bg-neon-green/20 animate-pulse-ring" />
            <div
              className="absolute inset-[-8px] w-[112px] h-[112px] rounded-full border-2 border-neon-green/30 animate-pulse-ring"
              style={{ animationDelay: '0.5s' }}
            />
          </>
        )}
        <div
          className={`
            relative w-20 h-20 rounded-full flex items-center justify-center
            transition-all duration-300 cursor-pointer
            ${
              active
                ? isRecording && isSpeaking
                  ? 'bg-neon-green neon-glow-green scale-110'
                  : 'bg-neon-green/60 border-2 border-neon-green'
                : 'bg-surface-light border-2 border-gray-500 hover:border-neon-green/60'
            }
          `}
        >
          {active ? (
            <div className="flex flex-col items-center">
              <Volume2
                className={`w-7 h-7 ${isRecording && isSpeaking ? 'text-surface-dark' : 'text-neon-green'}`}
              />
              {isRecording && (
                <span className="text-[10px] text-surface-dark font-mono mt-0.5">
                  {formatDuration(recordingDuration)}
                </span>
              )}
            </div>
          ) : (
            <Mic className="w-8 h-8 text-gray-400" />
          )}
        </div>
      </button>

      {/* 状态指示 */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2">
          {active && (
            <span
              className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-neon-green animate-pulse-dot' : isRecording ? 'bg-yellow-400' : 'bg-green-500'}`}
            />
          )}
          <p
            className={`text-sm ${active ? (isSpeaking ? 'text-neon-green' : 'text-gray-300') : 'text-gray-500'}`}
          >
            {statusText}
          </p>
        </div>
        {active && !isSpeaking && isRecording && (
          <p className="text-xs text-gray-500 mt-1">静音 {SILENCE_TIMEOUT / 1000}s 后自动停止</p>
        )}
      </div>
    </div>
  );
}

const SILENCE_TIMEOUT = 2000;
