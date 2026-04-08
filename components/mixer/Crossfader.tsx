"use client";

import { getAudioEngine } from "@/lib/audio-engine";

interface CrossfaderProps {
  value: number;
  onChange: (value: number) => void;
}

export default function Crossfader({ value, onChange }: CrossfaderProps) {
  const handleChange = (v: number) => {
    onChange(v);
    getAudioEngine().setCrossfade(v);
  };

  return (
    <div className="flex items-center gap-4 px-6 py-1">
      <span className="text-sm font-black text-deck-a tracking-wide">A</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => handleChange(parseFloat(e.target.value))}
        onDoubleClick={() => handleChange(0.5)}
        className="flex-1"
        style={{
          background: `linear-gradient(to right, var(--deck-a) 0%, var(--border) 35%, var(--border) 65%, var(--deck-b) 100%)`,
        }}
      />
      <span className="text-sm font-black text-deck-b tracking-wide">B</span>
    </div>
  );
}
