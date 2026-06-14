'use client';

import { useCallback, useRef, useState } from 'react';
import { webmBlobToWavDataUrl } from '@/lib/utils/audioToWav';

interface UseMediaRecorderReturn {
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string>; // 返回 data:audio/wav;base64,...
  isRecording: boolean;
  recordingDuration: number;
  error: string | null;
  hasPermission: boolean | null;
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
  const resolveRef = useRef<((dataUrl: string) => void) | null>(null);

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

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('浏览器不支持录音功能，请使用 Chrome 或 Edge');
      setHasPermission(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setHasPermission(true);

      // 浏览器只支持 WebM 格式录制
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        clearTimer();

        if (chunksRef.current.length === 0) {
          stopMediaTracks();
          if (resolveRef.current) {
            resolveRef.current('');
            resolveRef.current = null;
          }
          return;
        }

        // WebM blob → 解码 → 编码为 WAV → Base64 Data URL
        const webmBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        try {
          const wavDataUrl = await webmBlobToWavDataUrl(webmBlob);
          if (resolveRef.current) {
            resolveRef.current(wavDataUrl);
            resolveRef.current = null;
          }
        } catch (convErr) {
          console.error('WebM→WAV 转码失败:', convErr);
          if (resolveRef.current) {
            resolveRef.current('');
            resolveRef.current = null;
          }
        }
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
