'use client';

import { useCallback, useRef, useState } from 'react';

interface UseMediaRecorderReturn {
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string>; // 返回 base64 Data URL
  isRecording: boolean;
  recordingDuration: number;
  error: string | null;
  hasPermission: boolean | null; // null=未检查, true=已授权, false=已拒绝
}

export function useMediaRecorder(): UseMediaRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resolveRef = useRef<((base64: string) => void) | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopMediaTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    chunksRef.current = [];

    // 检查浏览器支持
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('浏览器不支持录音功能，请使用 Chrome 或 Edge');
      setHasPermission(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setHasPermission(true);

      // 选择支持的 MIME 类型
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/wav';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        setIsRecording(false);
        clearTimer();

        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          if (resolveRef.current) {
            // 确保是标准的 data:audio/webm;base64,... 格式
            // （修复 audio/webm;codecs=opus 导致 data URL 中含额外分号的问题）
            if (dataUrl && dataUrl.includes(';base64,')) {
              const rawBase64 = dataUrl.split(';base64,')[1];
              const cleanDataUrl = `data:audio/webm;base64,${rawBase64}`;
              resolveRef.current(cleanDataUrl);
            } else {
              resolveRef.current(dataUrl);
            }
            resolveRef.current = null;
          }
        };
        reader.readAsDataURL(blob);
        stopMediaTracks();
      };

      recorder.onerror = () => {
        setIsRecording(false);
        clearTimer();
        stopMediaTracks();
        setError('录音失败，请重试');
      };

      recorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      // 启动计时器
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setHasPermission(false);
        setError('麦克风权限被拒绝，请在浏览器设置中允许访问麦克风');
      } else {
        setHasPermission(false);
        setError('无法访问麦克风');
      }
    }
  }, [clearTimer, stopMediaTracks]);

  const stopRecording = useCallback((): Promise<string> => {
    return new Promise(resolve => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        resolveRef.current = resolve;
        mediaRecorderRef.current.stop();
        clearTimer();
      } else {
        // 没有在录音，立即 resolve 空字符串
        resolve('');
      }
    });
  }, [clearTimer]);

  return {
    startRecording,
    stopRecording,
    isRecording,
    recordingDuration,
    error,
    hasPermission,
  };
}
