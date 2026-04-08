"use client";

import Knob from "@/components/ui/Knob";

interface EQKnobsProps {
  low: number;
  mid: number;
  high: number;
  color: string;
  onLowChange: (v: number) => void;
  onMidChange: (v: number) => void;
  onHighChange: (v: number) => void;
}

export default function EQKnobs({
  low, mid, high, color,
  onLowChange, onMidChange, onHighChange,
}: EQKnobsProps) {
  return (
    <div className="flex items-center gap-5">
      <Knob value={high} label="HI" color={color} onChange={onHighChange} size={52} />
      <Knob value={mid} label="MID" color={color} onChange={onMidChange} size={52} />
      <Knob value={low} label="LO" color={color} onChange={onLowChange} size={52} />
    </div>
  );
}
