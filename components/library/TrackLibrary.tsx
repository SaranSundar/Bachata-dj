"use client";

import { useState, useEffect, useCallback } from "react";
import { Track } from "@/lib/types";

interface TrackLibraryProps {
  onLoadDeckA: (track: Track) => void;
  onLoadDeckB: (track: Track) => void;
  refreshKey?: number;
}

export default function TrackLibrary({ onLoadDeckA, onLoadDeckB, refreshKey }: TrackLibraryProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTracks = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/tracks");
    setTracks(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchTracks(); }, [fetchTracks, refreshKey]);

  const handleDelete = async (id: number) => {
    await fetch(`/api/tracks/${id}`, { method: "DELETE" });
    fetchTracks();
  };

  const filtered = tracks.filter(
    (t) => t.title.toLowerCase().includes(search.toLowerCase()) || t.artist.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-2.5">
      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search tracks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-surface-light border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
          />
        </div>
        <span className="text-xs font-semibold text-muted tabular-nums">{filtered.length} tracks</span>
      </div>

      {/* Track list */}
      <div className="overflow-auto max-h-[240px] rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-light/80 sticky top-0 backdrop-blur-sm">
            <tr className="text-left text-muted text-[11px] font-semibold uppercase tracking-wider">
              <th className="px-4 py-2.5">Title</th>
              <th className="px-4 py-2.5">Artist</th>
              <th className="px-4 py-2.5 w-16">Time</th>
              <th className="px-4 py-2.5 w-14">BPM</th>
              <th className="px-4 py-2.5 w-28 text-center">Load</th>
              <th className="px-4 py-2.5 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10 text-muted">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-muted">
                {tracks.length === 0 ? "No tracks yet. Download some from YouTube!" : "No matching tracks"}
              </td></tr>
            ) : (
              filtered.map((track) => (
                <tr key={track.id} className="border-t border-border/40 hover:bg-surface-light/40 transition-colors group">
                  <td className="px-4 py-2.5 truncate max-w-[200px] font-medium">{track.title}</td>
                  <td className="px-4 py-2.5 text-muted truncate max-w-[150px]">{track.artist}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted tabular-nums">{fmtDur(track.duration)}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted tabular-nums">{track.bpm ? Math.round(track.bpm) : "—"}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => onLoadDeckA(track)} className="px-3 py-1 rounded-md text-xs font-bold bg-deck-a/15 text-deck-a hover:bg-deck-a/25 border border-deck-a/20 hover:border-deck-a/40 transition-all">A</button>
                      <button onClick={() => onLoadDeckB(track)} className="px-3 py-1 rounded-md text-xs font-bold bg-deck-b/15 text-deck-b hover:bg-deck-b/25 border border-deck-b/20 hover:border-deck-b/40 transition-all">B</button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => handleDelete(track.id)} className="text-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100" title="Delete">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6" /><path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function fmtDur(s: number) {
  if (!s) return "—";
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
}
