"use client";

interface TransportControlsProps {
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onCue: () => void;
  currentTime: number;
  duration: number;
  color: string;
}

function formatTime(s: number): string {
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
}

export default function TransportControls({
  isPlaying,
  onPlay,
  onPause,
  onCue,
  currentTime,
  duration,
  color,
}: TransportControlsProps) {
  return (
    <div className="flex items-center gap-4">
      <button
        onClick={onCue}
        className="w-14 h-10 rounded-lg bg-surface-light border border-border text-muted text-xs font-bold uppercase tracking-wider hover:bg-surface-hover hover:text-foreground hover:border-muted transition-all"
        title="Cue"
      >
        CUE
      </button>

      <button
        onClick={isPlaying ? onPause : onPlay}
        className="w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all duration-200 shrink-0"
        style={{
          backgroundColor: isPlaying ? color : "var(--surface-light)",
          borderColor: color,
          boxShadow: isPlaying ? `0 0 20px ${color}40, 0 0 40px ${color}15` : "none",
        }}
      >
        {isPlaying ? (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
            <rect x="4" y="3" width="4.5" height="14" rx="1.5" />
            <rect x="11.5" y="3" width="4.5" height="14" rx="1.5" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
            <polygon points="6,3 17,10 6,17" />
          </svg>
        )}
      </button>

      <div className="font-mono tabular-nums leading-none">
        <span className="text-2xl font-bold tracking-tight" style={{ color }}>
          {formatTime(currentTime)}
        </span>
        <span className="text-sm text-muted ml-1.5">/ {formatTime(duration)}</span>
      </div>
    </div>
  );
}
