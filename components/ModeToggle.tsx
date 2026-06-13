'use client';

import { useState } from 'react';

interface ModeToggleProps {
  onModeChange: (useMimo: boolean) => void;
}

export default function ModeToggle({ onModeChange }: ModeToggleProps) {
  const [useMimo, setUseMimo] = useState(false);

  const toggleMode = () => {
    const newMode = !useMimo;
    setUseMimo(newMode);
    onModeChange(newMode);
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
        <input type="checkbox" checked={useMimo} onChange={toggleMode} />
        <span>{useMimo ? '增强模式 (MIMO)' : '本地模式 (免费)'}</span>
      </label>
      {useMimo && (
        <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>⚠️ 每次识别约 0.04 元</p>
      )}
    </div>
  );
}
