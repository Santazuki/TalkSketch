import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TalkSketch - AI 语音绘图工具',
  description: '用语音绘制流程图、时序图、甘特图 — 基于 MIMO-v2.5 多模态大模型',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={`${inter.className} bg-[#0f0f1a] text-gray-100 min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  );
}
