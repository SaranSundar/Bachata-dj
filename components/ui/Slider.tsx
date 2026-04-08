"use client";

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  orientation?: "horizontal" | "vertical";
  label?: string;
  className?: string;
  trackColor?: string;
  onChange: (value: number) => void;
}

export default function Slider({
  value,
  min,
  max,
  step = 0.01,
  orientation = "horizontal",
  label,
  className = "",
  trackColor,
  onChange,
}: SliderProps) {
  const isVertical = orientation === "vertical";
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className={`flex items-center gap-2 ${isVertical ? "flex-col" : ""} ${className}`}>
      {label && (
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted whitespace-nowrap">
          {label}
        </span>
      )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={isVertical ? "" : "w-full"}
        style={
          isVertical
            ? { writingMode: "vertical-lr", direction: "rtl", height: "100%", width: 20 }
            : { background: `linear-gradient(to right, ${trackColor || "#555"} ${percent}%, var(--border) ${percent}%)` }
        }
      />
    </div>
  );
}
