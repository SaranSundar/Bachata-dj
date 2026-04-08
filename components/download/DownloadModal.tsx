"use client";

import { useState, useCallback } from "react";

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloaded: () => void;
}

export default function DownloadModal({ isOpen, onClose, onDownloaded }: DownloadModalProps) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "downloading" | "done" | "error">("idle");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const handleDownload = useCallback(async () => {
    if (!url.trim()) return;
    setStatus("downloading");
    setProgress("Starting download...");
    setError("");

    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Download failed");
      }
      const track = await res.json();
      setStatus("done");
      setProgress(`Downloaded: ${track.title}`);
      setUrl("");
      onDownloaded();
      setTimeout(() => { setStatus("idle"); setProgress(""); onClose(); }, 1500);
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Download failed");
    }
  }, [url, onClose, onDownloaded]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-lg bg-surface border border-border rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Download from YouTube</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground transition-colors p-1 rounded-lg hover:bg-surface-light">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted mb-2 block">YouTube URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleDownload()}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full h-12 px-4 rounded-xl bg-surface-light border border-border text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              disabled={status === "downloading"}
            />
          </div>

          <p className="text-xs text-muted leading-relaxed">
            Audio will be downloaded in highest quality WAV format for lossless DJ playback.
          </p>

          {progress && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-light border border-border">
              {status === "downloading" && <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin shrink-0" />}
              {status === "done" && (
                <svg className="shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5"><polyline points="20,6 9,17 4,12" /></svg>
              )}
              <span className={`text-sm ${status === "done" ? "text-green-400 font-medium" : "text-muted"}`}>{progress}</span>
            </div>
          )}

          {error && (
            <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 px-4 py-3 rounded-xl">{error}</div>
          )}

          <button
            onClick={handleDownload}
            disabled={!url.trim() || status === "downloading"}
            className="h-12 rounded-xl bg-accent hover:bg-accent/80 disabled:opacity-30 disabled:cursor-not-allowed text-white font-semibold text-sm transition-all"
          >
            {status === "downloading" ? "Downloading..." : "Download"}
          </button>
        </div>
      </div>
    </div>
  );
}
