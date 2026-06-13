'use client';

interface CostIndicatorProps {
  mimoCount: number;
  imageCount: number;
}

export default function CostIndicator({ mimoCount, imageCount }: CostIndicatorProps) {
  const mimoCost = mimoCount * 0.04;
  const imageCost = imageCount * 0.3;
  const totalCost = mimoCost + imageCost;

  return (
    <div
      style={{
        padding: '15px',
        background: '#f0f8ff',
        borderRadius: '8px',
        marginBottom: '20px',
        border: '1px solid #0066cc',
      }}
    >
      <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#333' }}>费用统计</h3>
      <div style={{ fontSize: '12px', color: '#555' }}>
        <p>
          MIMO 识别: {mimoCount} 次 (¥{mimoCost.toFixed(2)})
        </p>
        <p>
          图像生成: {imageCount} 张 (¥{imageCost.toFixed(2)})
        </p>
        <p style={{ fontWeight: 'bold', marginTop: '8px', color: '#0066cc' }}>
          总计: ¥{totalCost.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
