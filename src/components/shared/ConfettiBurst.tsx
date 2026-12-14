import React from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const PIECES = [
  { left: '12%', delay: '0ms', color: '#F59E0B', rot: '18deg' },
  { left: '22%', delay: '60ms', color: '#F43F5E', rot: '-24deg' },
  { left: '34%', delay: '20ms', color: '#10B981', rot: '35deg' },
  { left: '46%', delay: '90ms', color: '#0EA5E9', rot: '-15deg' },
  { left: '58%', delay: '30ms', color: '#8B5CF6', rot: '22deg' },
  { left: '70%', delay: '70ms', color: '#FB923C', rot: '-30deg' },
  { left: '82%', delay: '10ms', color: '#14B8A6', rot: '14deg' },
  { left: '90%', delay: '50ms', color: '#EC4899', rot: '-20deg' },
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-64 overflow-hidden"
    >
      {PIECES.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
            transform: `rotate(${p.rot})`,
          }}
          className="confetti-drop absolute -top-3 h-3.5 w-2.5 rounded-sm opacity-90"
        />
      ))}
    </div>
  );
};
