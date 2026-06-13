'use client';

import { useRef, useState } from 'react';
import CanvasArea from '@/components/CanvasArea';
import AudioRecorder from '@/components/AudioRecorder';
import ModeToggle from '@/components/ModeToggle';
import CostIndicator from '@/components/CostIndicator';
import { CommandParser } from '@/lib/parser/CommandParser';
import { POSITIONS, SIZES } from '@/lib/utils/constants';

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [status, setStatus] = useState('等待语音输入...');
  const [useMimo, setUseMimo] = useState(false);
  const [mimoCount, setMimoCount] = useState(0);
  const [imageCount, setImageCount] = useState(0);
  const parser = new CommandParser();

  const handleTranscript = async (text: string) => {
    setStatus(`识别: ${text}`);

    if (useMimo) {
      setMimoCount(prev => prev + 1);
    }

    // 检查是否是图像生成指令
    if (text.includes('生成') || text.includes('画一张')) {
      await handleImageGeneration(text);
      return;
    }

    const command = parser.parse(text);
    if (!command) {
      setStatus('无法识别指令');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    switch (command.type) {
      case 'drawCircle':
        drawCircle(ctx, command.params);
        break;
      case 'drawRectangle':
        drawRectangle(ctx, command.params);
        break;
      case 'drawLine':
        drawLine(ctx, command.params);
        break;
      case 'clear':
        ctx.clearRect(0, 0, 800, 600);
        setStatus('画布已清空');
        break;
      case 'setColor':
        setCurrentColor(command.params?.color || '#000000');
        setStatus(`颜色设置为 ${command.params?.colorName}`);
        break;
      default:
        setStatus(`已执行: ${command.type}`);
    }
  };

  const handleImageGeneration = async (prompt: string) => {
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, confirmed: true }),
      });
      const data = await res.json();

      if (data.code === 0) {
        setImageCount(prev => prev + 1);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 250, 150, 300, 300);
          setStatus('图片已生成');
        };
        img.src = data.data.url;
      } else {
        setStatus(`生成失败: ${data.message}`);
      }
    } catch (error) {
      setStatus('图像生成错误');
    }
  };

  const drawCircle = (ctx: CanvasRenderingContext2D, params: any) => {
    const pos = POSITIONS[params.position] || POSITIONS.center;
    const size = SIZES[params.size] || SIZES.medium;
    const x = 800 * pos.x;
    const y = 600 * pos.y;
    const radius = size.circle;
    const color = params.color || currentColor;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    setStatus(`已画圆形`);
  };

  const drawRectangle = (ctx: CanvasRenderingContext2D, params: any) => {
    const pos = POSITIONS[params.position] || POSITIONS.center;
    const size = SIZES[params.size] || SIZES.medium;
    const x = 800 * pos.x - size.rectangle / 2;
    const y = 600 * pos.y - size.rectangle / 2;
    const color = params.color || currentColor;

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, size.rectangle, size.rectangle);
    setStatus(`已画矩形`);
  };

  const drawLine = (ctx: CanvasRenderingContext2D, params: any) => {
    const pos = POSITIONS[params.position] || POSITIONS.center;
    const size = SIZES[params.size] || SIZES.medium;
    const x = 800 * pos.x;
    const y = 600 * pos.y;
    const color = params.color || currentColor;

    ctx.beginPath();
    ctx.moveTo(x - size.line / 2, y);
    ctx.lineTo(x + size.line / 2, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    setStatus(`已画线条`);
  };

  return (
    <main style={{ padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '10px' }}>TalkSketch - AI语音绘图工具</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>Next.js + MIMO + GPT-image-2</p>

      <CostIndicator mimoCount={mimoCount} imageCount={imageCount} />
      <ModeToggle onModeChange={setUseMimo} />
      <AudioRecorder onTranscript={handleTranscript} />

      <div style={{ marginBottom: '20px' }}>
        <p style={{ fontSize: '14px', color: '#555' }}>状态: {status}</p>
        <p style={{ fontSize: '14px', color: '#555' }}>当前颜色: {currentColor}</p>
      </div>

      <CanvasArea ref={canvasRef} />

      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <h3>支持的语音指令:</h3>
        <ul>
          <li>画一个圆 / 画一个方块 / 画一条线</li>
          <li>在左边画一个红色的大圆</li>
          <li>生成一只可爱的猫（AI 图像）</li>
          <li>清空画布</li>
        </ul>
      </div>
    </main>
  );
}
