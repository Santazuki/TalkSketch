/**
 * 将 WebM Audio Blob 转码为 WAV 格式的 Data URL
 * 使用 Web Audio API 解码 → PCM → WAV 封装
 */
export async function webmBlobToWavDataUrl(webmBlob: Blob): Promise<string> {
  const audioContext = new AudioContext();

  try {
    // 读取 WebM blob 为 ArrayBuffer
    const arrayBuffer = await webmBlob.arrayBuffer();

    // 用 AudioContext 解码为 PCM AudioBuffer
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    // 将 AudioBuffer 编码为 WAV
    const wavBuffer = audioBufferToWav(audioBuffer);

    // 转为 Base64 Data URL
    const base64 = arrayBufferToBase64(wavBuffer);
    return `data:audio/wav;base64,${base64}`;
  } finally {
    audioContext.close();
  }
}

/**
 * 将 AudioBuffer 编码为 WAV 格式（PCM 16-bit, mono 或 stereo）
 */
function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;

  // 获取所有声道的 PCM 数据（交错格式）
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }
  const totalSamples = channels[0].length;
  const dataLength = totalSamples * numChannels * bytesPerSample;
  const headerLength = 44;
  const totalLength = headerLength + dataLength;

  const wav = new ArrayBuffer(totalLength);
  const view = new DataView(wav);

  // RIFF chunk
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, totalLength - 8, true);
  writeAscii(view, 8, 'WAVE');

  // fmt sub-chunk
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM = 16 byte fmt chunk
  view.setUint16(20, 1, true); // format = PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true); // byte rate
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data sub-chunk
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  // Write interleaved PCM samples
  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, int16, true);
      offset += 2;
    }
  }

  return wav;
}

function writeAscii(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
