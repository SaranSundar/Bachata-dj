"use client";

import { CuePoint } from "@/lib/types";

const CUE_COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6"];

interface HotCuesProps {
  cuePoints: CuePoint[];
  currentTime: number;
  trackId: number | null;
  onSetCue: (slot: number, position: number) => void;
  onJumpToCue: (position: number) => void;
  onDeleteCue: (slot: number) => void;
}

export default function HotCues({
  cuePoints, currentTime, trackId,
  onSetCue, onJumpToCue, onDeleteCue,
}: HotCuesProps) {
  if (!trackId) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted mr-1">CUE</span>
      {[1, 2, 3, 4].map((slot) => {
        const cue = cuePoints.find((c) => c.slot === slot);
        const clr = CUE_COLORS[slot - 1];
        const isSet = !!cue;

        return (
          <button
            key={slot}
            onClick={() => cue ? onJumpToCue(cue.position) : onSetCue(slot, currentTime)}
            onContextMenu={(e) => { e.preventDefault(); if (cue) onDeleteCue(slot); }}
            className="w-10 h-8 rounded-lg text-xs font-bold transition-all duration-150"
            style={{
              backgroundColor: isSet ? clr : "var(--surface-light)",
              border: `2px solid ${isSet ? clr : "var(--border)"}`,
              color: isSet ? "#fff" : "var(--muted)",
              boxShadow: isSet ? `0 0 12px ${clr}40` : "none",
            }}
            title={cue ? `Jump to ${fmt(cue.position)} (right-click to delete)` : `Set cue ${slot}`}
          >
            {slot}
          </button>
        );
      })}
    </div>
  );
}

function fmt(s: number) { return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`; }
