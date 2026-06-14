'use client';

import { useCallback, useRef, useState } from 'react';

interface UseMediaRecorderReturn {
  startListening: () => Promise<void>;
  stopListening: () => void;
  pauseListening: () => void;
  resumeListening: () => void;
  isRecording: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  recordingDuration: number;
  error: string | null;
  hasPermission: boolean | null;
  onTranscribed: (cb: (text: string) => void) => void;
}

const SILENCE_THRESHOLD = 0.02; // 音量阈值
const SILENCE_TIMEOUT = 2000; // 静音 2 秒自动停止
const MAX_RECORD_DURATION = 30; // 最长录制 30 秒

export function useMediaRecorder(): UseMediaRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcribedCbRef = useRef<((text: string) => void) | null>(null);
  const activeRef = useRef(true);
  const isPausedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopMedia = useCallback(() => {
    clearTimers();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setIsSpeaking(false);
    setRecordingDuration(0);
  }, [clearTimers]);

  /** 用 AnalyserNode 监测音量，返回是否正在说话 */
  const startSilenceDetection = useCallback((stream: MediaStream): (() => void) => {
    const audioCtx = new AudioContext();
    audioContextRef.current = audioCtx;
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    let speaking = false;
    let interval = setInterval(() => {
      if (!activeRef.current) return;
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length / 255;

      if (avg > SILENCE_THRESHOLD) {
        // 检测到声音
        if (!speaking) {
          speaking = true;
          setIsSpeaking(true);
          // 清除静音定时器
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
          }
        }
      } else if (speaking) {
        // 声音消失，启动静音倒计时
        if (!silenceTimerRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            // 静音超时 → 自动停止
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              mediaRecorderRef.current.stop();
            }
          }, SILENCE_TIMEOUT);
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, []);

  /** 将 WebM blob 转码为 WAV Data URL */
  const blobToWavDataUrl = useCallback(async (webmBlob: Blob): Promise<string> => {
    try {
      const audioCtx = new AudioContext();
      const arrayBuffer = await webmBlob.arrayBuffer();
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      const wav = audioBufferToWav(audioBuffer);
      audioCtx.close();
      const bytes = new Uint8Array(wav);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      return `data:audio/wav;base64,${btoa(binary)}`;
    } catch {
      // 转码失败，回退到直接读 WebM data URL
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(webmBlob);
      });
    }
  }, []);

  const startListening = useCallback(async () => {
    setError(null);
    activeRef.current = true;

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('浏览器不支持录音');
      setHasPermission(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setHasPermission(true);

      // 启动静音检测（持续运行）
      const stopDetection = startSilenceDetection(stream);

      // 开始录音的函数
      const beginRecord = () => {
        if (!activeRef.current) return;
        chunksRef.current = [];
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm';
        const recorder = new MediaRecorder(stream, { mimeType });
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e: BlobEvent) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        recorder.onstop = async () => {
          setIsRecording(false);
          clearTimers();
          if (!activeRef.current) return;

          // 转码并发给 ASR
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
            const dataUrl = await blobToWavDataUrl(blob);
            try {
              const res = await fetch('/api/transcribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ audio: dataUrl }),
              });
              const data = await res.json();
              console.log('[useMediaRecorder] ASR response:', data);
              if (res.ok && data.code === 0 && data.text && transcribedCbRef.current) {
                console.log('[useMediaRecorder] Calling transcribedCb with:', data.text);
                transcribedCbRef.current(data.text);
              } else {
                console.log(
                  '[useMediaRecorder] ASR skipped - res.ok:',
                  res.ok,
                  'code:',
                  data.code,
                  'text:',
                  data.text,
                  'cb:',
                  !!transcribedCbRef.current
                );
              }
            } catch (e) {
              console.error('[useMediaRecorder] ASR error:', e);
            }
          }

          // 如果仍在活跃且未暂停，重新启动录音（持续监听）
          if (activeRef.current && !isPausedRef.current) {
            setTimeout(() => beginRecord(), 500);
          }
        };

        recorder.start();
        setIsRecording(true);
        setRecordingDuration(0);
        timerRef.current = setInterval(() => {
          setRecordingDuration(prev => {
            if (
              prev >= MAX_RECORD_DURATION - 1 &&
              mediaRecorderRef.current?.state === 'recording'
            ) {
              mediaRecorderRef.current.stop();
            }
            return prev + 1;
          });
        }, 1000);
      };

      // 首次启动录音
      beginRecord();
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setHasPermission(false);
        setError('麦克风权限被拒绝');
      } else {
        setError('无法访问麦克风');
      }
    }
  }, [clearTimers, blobToWavDataUrl, startSilenceDetection]);

  const stopListening = useCallback(() => {
    activeRef.current = false;
    stopMedia();
  }, [stopMedia]);

  const onTranscribed = useCallback((cb: (text: string) => void) => {
    transcribedCbRef.current = cb;
  }, []);

  const pauseListening = useCallback(() => {
    isPausedRef.current = true;
    setIsPaused(true);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    clearTimers();
  }, [clearTimers]);

  const resumeListening = useCallback(() => {
    isPausedRef.current = false;
    setIsPaused(false);
    if (activeRef.current && streamRef.current) {
      setTimeout(() => {
        if (!activeRef.current || isPausedRef.current) return;
        chunksRef.current = [];
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm';
        const rec = new MediaRecorder(streamRef.current!, { mimeType });
        mediaRecorderRef.current = rec;
        rec.ondataavailable = (e: BlobEvent) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        rec.onstop = async () => {
          setIsRecording(false);
          clearTimers();
          if (!activeRef.current || isPausedRef.current) return;
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
            const dataUrl = await blobToWavDataUrl(blob);
            try {
              const res = await fetch('/api/transcribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ audio: dataUrl }),
              });
              const data = await res.json();
              console.log('[useMediaRecorder:resume] ASR response:', data);
              if (res.ok && data.code === 0 && data.text && transcribedCbRef.current) {
                console.log('[useMediaRecorder:resume] Calling transcribedCb with:', data.text);
                transcribedCbRef.current(data.text);
              }
            } catch (e) {
              console.error('[useMediaRecorder:resume] ASR error:', e);
            }
          }
          if (activeRef.current && !isPausedRef.current)
            setTimeout(() => {
              if (!isPausedRef.current) resumeListening();
            }, 500);
        };
        rec.start();
        setIsRecording(true);
        setRecordingDuration(0);
        timerRef.current = setInterval(() => {
          setRecordingDuration(prev => {
            if (prev >= MAX_RECORD_DURATION - 1 && mediaRecorderRef.current?.state === 'recording')
              mediaRecorderRef.current.stop();
            return prev + 1;
          });
        }, 1000);
      }, 300);
    }
  }, [clearTimers, blobToWavDataUrl]);

  return {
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
  };
}

/** AudioBuffer → WAV ArrayBuffer (PCM 16-bit) */
function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));
  const totalSamples = channels[0].length;
  const dataLength = totalSamples * numChannels * bytesPerSample;
  const buf = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buf);
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, bitsPerSample, true);
  w(36, 'data');
  view.setUint32(40, dataLength, true);
  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    for (let c = 0; c < numChannels; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return buf;
}
