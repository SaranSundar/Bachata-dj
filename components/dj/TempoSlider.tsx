"use client";

interface TempoSliderProps {
  tempo: number;
  bpm: number | null;
  color: string;
  onChange: (tempo: number) => void;
  onSync?: () => void;
}

export default function TempoSlider({ tempo, bpm, color, onChange, onSync }: TempoSliderProps) {
  const percent = Math.round((tempo - 1) * 100 * 10) / 10;
  const effectiveBpm = bpm ? Math.round(bpm * tempo * 10) / 10 : null;

  return (
    <div className="flex items-center gap-3 flex-1">
      {onSync && (
        <button
          onClick={onSync}
          className="px-3 h-8 rounded-lg text-[11px] font-bold uppercase tracking-wide bg-surface-light border border-border text-muted hover:bg-surface-hover hover:text-foreground hover:border-muted transition-all"
        >
          SYNC
        </button>
      )}
      <span className="text-xs font-mono text-muted w-10 text-right tabular-nums">
        {percent > 0 ? "+" : ""}{percent.toFixed(1)}%
      </span>
      <input
        type="range"
        min={0.92}
        max={1.08}
        step={0.001}
        value={tempo}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        onDoubleClick={() => onChange(1)}
        className="flex-1"
        style={{
          background: `linear-gradient(to right, var(--border) ${((tempo - 0.92) / 0.16) * 100}%, var(--border) 100%)`,
        }}
      />
      {effectiveBpm && (
        <span className="font-mono text-sm font-bold tabular-nums" style={{ color }}>
          {effectiveBpm}
        </span>
      )}
    </div>
  );
}
