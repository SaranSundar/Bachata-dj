"use client";

import { useEffect, useRef, useCallback } from "react";
import WaveSurfer from "wavesurfer.js";

interface WaveformProps {
  audioUrl: string | null;
  color: string;
  isPlaying: boolean;
  onReady?: (duration: number) => void;
  onTimeUpdate?: (time: number) => void;
  onSeek?: (time: number) => void;
  onAudioElement?: (el: HTMLAudioElement) => void;
  playbackRate?: number;
  loopStart?: number | null;
  loopEnd?: number | null;
}

export default function Waveform({
  audioUrl, color, isPlaying,
  onReady, onTimeUpdate, onSeek, onAudioElement,
  playbackRate = 1, loopStart, loopEnd,
}: WaveformProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WaveSurfer | null>(null);
  const isReadyRef = useRef(false);
  const loopRef = useRef({ start: loopStart, end: loopEnd });
  loopRef.current = { start: loopStart, end: loopEnd };

  useEffect(() => {
    if (!containerRef.current || !audioUrl) return;
    isReadyRef.current = false;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: `${color}55`,
      progressColor: color,
      cursorColor: "#ffffff",
      cursorWidth: 2,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 100,
      normalize: true,
      backend: "MediaElement",
      mediaControls: false,
      url: audioUrl,
    });

    ws.on("ready", () => {
      isReadyRef.current = true;
      onReady?.(ws.getDuration());
      const el = ws.getMediaElement();
      if (el) onAudioElement?.(el);
    });
    ws.on("timeupdate", (time: number) => {
      onTimeUpdate?.(time);
      const { start, end } = loopRef.current;
      if (start != null && end != null && time >= end) ws.setTime(start);
    });
    ws.on("seeking", (time: number) => onSeek?.(time));
    wsRef.current = ws;

    return () => { ws.destroy(); wsRef.current = null; isReadyRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl]);

  useEffect(() => {
    const ws = wsRef.current;
    if (!ws || !isReadyRef.current) return;
    if (isPlaying && !ws.isPlaying()) ws.play();
    else if (!isPlaying && ws.isPlaying()) ws.pause();
  }, [isPlaying]);

  useEffect(() => {
    const ws = wsRef.current;
    if (ws && isReadyRef.current) ws.setPlaybackRate(playbackRate, true);
  }, [playbackRate]);

  const seekTo = useCallback((time: number) => {
    if (wsRef.current && isReadyRef.current) wsRef.current.setTime(time);
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      (containerRef.current as HTMLDivElement & { seekTo?: (t: number) => void }).seekTo = seekTo;
    }
  }, [seekTo]);

  return (
    <div className="w-full relative">
      <div
        ref={containerRef}
        className="w-full rounded-xl overflow-hidden bg-surface-light/30"
        style={{ minHeight: 100 }}
      />
      {!audioUrl && (
        <div className="absolute inset-0 flex items-center justify-center text-muted text-sm font-medium">
          No track loaded
        </div>
      )}
      {loopStart != null && loopEnd != null && wsRef.current && isReadyRef.current && (
        <div
          className="absolute top-0 bottom-0 pointer-events-none rounded"
          style={{
            left: `${(loopStart / (wsRef.current.getDuration() || 1)) * 100}%`,
            width: `${((loopEnd - loopStart) / (wsRef.current.getDuration() || 1)) * 100}%`,
            background: `${color}15`,
            borderLeft: `2px solid ${color}`,
            borderRight: `2px solid ${color}`,
          }}
        />
      )}
    </div>
  );
}
