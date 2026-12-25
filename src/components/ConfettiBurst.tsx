import React, { useMemo } from "react";

const COLORS = ["#FF6B35", "#FACC15", "#22C55E", "#38BDF8", "#EC4899", "#A855F7"];

interface ConfettiBurstProps {
  active: boolean;
}

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ active }) => {
  const pieces = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      left: (i * 2.4 + (i % 5) * 1.3) % 100,
      color: COLORS[i % COLORS.length],
      delay: (i % 9) * 0.09,
      duration: 2.3 + (i % 5) * 0.32,
      size: 8 + (i % 4) * 3,
      rounded: i % 2 === 0,
    }));
  }, []);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className={`absolute -top-4 animate-confetti-fall ${p.rounded ? "rounded-full" : "rounded-sm"}`}
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.rounded ? p.size : p.size * 0.65}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
};
