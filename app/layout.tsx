import './globals.css';

export const metadata = {
  title: 'TalkSketch - AI语音绘图工具',
  description: '七牛云实训营作品',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
