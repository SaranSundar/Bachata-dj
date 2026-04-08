"use client";

interface LoopControlsProps {
  loopIn: number | null;
  loopOut: number | null;
  isLooping: boolean;
  currentTime: number;
  bpm: number | null;
  color: string;
  onSetLoopIn: (time: number) => void;
  onSetLoopOut: (time: number) => void;
  onToggleLoop: () => void;
  onAutoLoop: (beats: number) => void;
}

export default function LoopControls({
  loopIn, loopOut, isLooping, currentTime, bpm, color,
  onSetLoopIn, onSetLoopOut, onToggleLoop, onAutoLoop,
}: LoopControlsProps) {
  const hasLoop = loopIn !== null && loopOut !== null;

  const btnClass = (active: boolean) =>
    `h-8 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-all duration-150 ${
      active
        ? "text-white"
        : "bg-surface-light border border-border text-muted hover:bg-surface-hover hover:text-foreground hover:border-muted"
    }`;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onSetLoopIn(currentTime)}
        className={`${btnClass(loopIn !== null)} px-3`}
        style={loopIn !== null ? { backgroundColor: color, borderColor: color, border: `2px solid ${color}` } : undefined}
      >
        IN
      </button>
      <button
        onClick={() => onSetLoopOut(currentTime)}
        className={`${btnClass(loopOut !== null)} px-3`}
        style={loopOut !== null ? { backgroundColor: color, borderColor: color, border: `2px solid ${color}` } : undefined}
      >
        OUT
      </button>
      {hasLoop && (
        <button
          onClick={onToggleLoop}
          className={`${btnClass(isLooping)} px-3`}
          style={isLooping ? { backgroundColor: color, border: `2px solid ${color}`, boxShadow: `0 0 12px ${color}40` } : undefined}
        >
          LOOP
        </button>
      )}
      {bpm && (
        <>
          {[1, 2, 4, 8].map((b) => (
            <button
              key={b}
              onClick={() => onAutoLoop(b)}
              className="w-8 h-8 rounded-lg text-[11px] font-mono font-bold bg-surface-light border border-border text-muted hover:bg-surface-hover hover:text-foreground hover:border-muted transition-all"
            >
              {b}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
