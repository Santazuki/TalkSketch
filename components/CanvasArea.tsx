'use client';

import { forwardRef, useEffect } from 'react';

interface CanvasAreaProps {
  width?: number;
  height?: number;
}

const CanvasArea = forwardRef<HTMLCanvasElement, CanvasAreaProps>(
  ({ width = 800, height = 600 }, ref) => {
    useEffect(() => {
      if (ref && 'current' in ref && ref.current) {
        const ctx = ref.current.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
        }
      }
    }, [ref, width, height]);

    return (
      <canvas
        ref={ref}
        width={width}
        height={height}
        style={{
          border: '2px solid #333',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        }}
      />
    );
  }
);

CanvasArea.displayName = 'CanvasArea';

export default CanvasArea;
