"use client";

import { useState, useCallback, useEffect } from "react";
import { Track, DeckState } from "@/lib/types";
import Deck from "@/components/dj/Deck";
import MixerPanel from "@/components/mixer/MixerPanel";
import TrackLibrary from "@/components/library/TrackLibrary";
import DownloadModal from "@/components/download/DownloadModal";

export default function Home() {
  const [showDownload, setShowDownload] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deckAState, setDeckAState] = useState<DeckState | null>(null);
  const [deckBState, setDeckBState] = useState<DeckState | null>(null);

  const loadIntoDeck = useCallback((deckId: "A" | "B", track: Track) => {
    const el = document.getElementById(`deck-${deckId}`) as HTMLElement & { loadTrack?: (t: Track) => void } | null;
    el?.loadTrack?.(track);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === "d") { e.preventDefault(); setShowDownload(true); }
      if (e.key === "Escape") setShowDownload(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface/90 backdrop-blur-sm">
        <h1 className="text-xl font-black tracking-tight">
          <span className="text-accent">Bachata</span>
          <span className="text-foreground">DJ</span>
        </h1>
        <button
          onClick={() => setShowDownload(true)}
          className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent/80 text-white text-sm font-semibold transition-all hover:shadow-[0_0_20px_var(--accent-dim)]"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7,10 12,15 17,10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download
          <kbd className="text-[10px] opacity-50 bg-white/10 px-1.5 py-0.5 rounded font-mono">D</kbd>
        </button>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Decks */}
        <div className="flex-1 grid grid-cols-2 gap-2.5 p-2.5 min-h-0">
          <Deck
            deckId="A"
            color="var(--deck-a)"
            onStateChange={setDeckAState}
            otherDeckBpm={deckBState?.track?.bpm}
            otherDeckTempo={deckBState?.tempo}
          />
          <Deck
            deckId="B"
            color="var(--deck-b)"
            onStateChange={setDeckBState}
            otherDeckBpm={deckAState?.track?.bpm}
            otherDeckTempo={deckAState?.tempo}
          />
        </div>

        {/* Crossfader */}
        <MixerPanel />

        {/* Library */}
        <div className="p-3 border-t border-border overflow-auto">
          <TrackLibrary
            onLoadDeckA={(t) => loadIntoDeck("A", t)}
            onLoadDeckB={(t) => loadIntoDeck("B", t)}
            refreshKey={refreshKey}
          />
        </div>
      </div>

      {/* Download Modal */}
      <DownloadModal
        isOpen={showDownload}
        onClose={() => setShowDownload(false)}
        onDownloaded={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
