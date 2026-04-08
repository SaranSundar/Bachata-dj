"use client";

import { useCallback, useRef, useState } from "react";

interface KnobProps {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  label: string;
  color?: string;
  onChange: (value: number) => void;
}

export default function Knob({
  value,
  min = -12,
  max = 12,
  size = 56,
  label,
  color = "#e8e6e3",
  onChange,
}: KnobProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startY: number; startValue: number } | null>(null);

  const normalized = (value - min) / (max - min);
  const angle = -135 + normalized * 270;
  const r = size / 2 - 6;
  const cx = size / 2;
  const cy = size / 2;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      dragRef.current = { startY: e.clientY, startValue: value };
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [value]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      const delta = (dragRef.current.startY - e.clientY) * 0.2;
      const range = max - min;
      const newValue = Math.max(min, Math.min(max, dragRef.current.startValue + delta * (range / 60)));
      onChange(Math.round(newValue * 10) / 10);
    },
    [min, max, onChange]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
    setIsDragging(false);
  }, []);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const step = (max - min) / 48;
      const newValue = Math.max(min, Math.min(max, value + (e.deltaY > 0 ? -step : step)));
      onChange(Math.round(newValue * 10) / 10);
    },
    [value, min, max, onChange]
  );

  const displayValue = value > 0 ? `+${value.toFixed(0)}` : value.toFixed(0);

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div className="relative">
        <svg
          width={size}
          height={size}
          className="cursor-pointer"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={() => onChange(0)}
          onWheel={handleWheel}
        >
          {/* Background track arc */}
          <path d={describeArc(cx, cy, r + 1, -135, 135)} fill="none" stroke="#1a1a24" strokeWidth="3" strokeLinecap="round" />
          {/* Value arc */}
          {value !== 0 && (
            <path d={describeArc(cx, cy, r + 1, -135, -135 + normalized * 270)} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" opacity={0.6} />
          )}
          {/* Knob body */}
          <circle cx={cx} cy={cy} r={r - 4} fill="#181822" stroke={isDragging ? color : "#2a2a35"} strokeWidth="1.5" />
          {/* Indicator */}
          <line
            x1={cx} y1={cy - 4} x2={cx} y2={cy - r + 7}
            stroke={color} strokeWidth="2.5" strokeLinecap="round"
            transform={`rotate(${angle}, ${cx}, ${cy})`}
          />
        </svg>
        {/* Drag tooltip */}
        {isDragging && (
          <div
            className="absolute -top-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-black whitespace-nowrap"
            style={{ backgroundColor: color }}
          >
            {displayValue}dB
          </div>
        )}
      </div>
      <span
        className="text-[10px] font-semibold tracking-widest uppercase"
        style={{ color: value !== 0 ? color : "var(--muted)" }}
      >
        {label}
      </span>
    </div>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polarToCartesian(cx, cy, r, end);
  const e = polarToCartesian(cx, cy, r, start);
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${end - start <= 180 ? "0" : "1"} 0 ${e.x} ${e.y}`;
}
