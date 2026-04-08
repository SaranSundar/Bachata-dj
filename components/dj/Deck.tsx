"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Track, CuePoint, DeckState } from "@/lib/types";
import { getAudioEngine } from "@/lib/audio-engine";
import Waveform from "./Waveform";
import TransportControls from "./TransportControls";
import EQKnobs from "./EQKnobs";
import HotCues from "./HotCues";
import LoopControls from "./LoopControls";
import TempoSlider from "./TempoSlider";
import Slider from "@/components/ui/Slider";

interface DeckProps {
  deckId: "A" | "B";
  color: string;
  onStateChange?: (state: DeckState) => void;
  otherDeckBpm?: number | null;
  otherDeckTempo?: number;
}

export default function Deck({ deckId, color, onStateChange, otherDeckBpm, otherDeckTempo }: DeckProps) {
  const [track, setTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [tempo, setTempo] = useState(1);
  const [eqLow, setEqLow] = useState(0);
  const [eqMid, setEqMid] = useState(0);
  const [eqHigh, setEqHigh] = useState(0);
  const [cuePoints, setCuePoints] = useState<CuePoint[]>([]);
  const [loopIn, setLoopIn] = useState<number | null>(null);
  const [loopOut, setLoopOut] = useState<number | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [cuePosition, setCuePosition] = useState(0);

  const audioConnectedRef = useRef(false);
  const waveformRef = useRef<HTMLDivElement>(null);

  useEffect(() => { getAudioEngine().createDeck(deckId); }, [deckId]);
  useEffect(() => { getAudioEngine().setVolume(deckId, volume); }, [deckId, volume]);
  useEffect(() => {
    const e = getAudioEngine();
    e.setEQ(deckId, "low", eqLow);
    e.setEQ(deckId, "mid", eqMid);
    e.setEQ(deckId, "high", eqHigh);
  }, [deckId, eqLow, eqMid, eqHigh]);

  useEffect(() => {
    onStateChange?.({ track, isPlaying, currentTime, volume, tempo, eqLow, eqMid, eqHigh, cuePoints, loopIn, loopOut, isLooping });
  }, [track, isPlaying, currentTime, volume, tempo, eqLow, eqMid, eqHigh, cuePoints, loopIn, loopOut, isLooping, onStateChange]);

  const handleAudioElement = useCallback((el: HTMLAudioElement) => {
    if (!audioConnectedRef.current) {
      getAudioEngine().connectAudioElement(deckId, el);
      audioConnectedRef.current = true;
    }
  }, [deckId]);

  const seekTo = useCallback((time: number) => {
    const el = waveformRef.current as HTMLDivElement & { seekTo?: (t: number) => void } | null;
    if (el?.seekTo) el.seekTo(time);
  }, []);

  const handleCue = useCallback(() => {
    if (isPlaying) { setIsPlaying(false); seekTo(cuePosition); }
    else setCuePosition(currentTime);
  }, [isPlaying, cuePosition, currentTime, seekTo]);

  const loadTrack = useCallback((t: Track) => {
    setTrack(t);
    setIsPlaying(false);
    setCurrentTime(0);
    setCuePosition(0);
    setLoopIn(null);
    setLoopOut(null);
    setIsLooping(false);
    audioConnectedRef.current = false;
    fetch(`/api/tracks/${t.id}/cues`).then(r => r.json()).then(setCuePoints).catch(() => {});
  }, []);

  useEffect(() => {
    const el = document.getElementById(`deck-${deckId}`);
    if (el) (el as HTMLElement & { loadTrack?: (t: Track) => void }).loadTrack = loadTrack;
  }, [deckId, loadTrack]);

  const handleSetCue = useCallback(async (slot: number, position: number) => {
    if (!track) return;
    const res = await fetch(`/api/tracks/${track.id}/cues`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot, position, label: `Cue ${slot}`, color: "#fff" }),
    });
    setCuePoints(await res.json());
  }, [track]);

  const handleDeleteCue = useCallback(async (slot: number) => {
    if (!track) return;
    const res = await fetch(`/api/tracks/${track.id}/cues`, {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot }),
    });
    setCuePoints(await res.json());
  }, [track]);

  const handleSync = useCallback(() => {
    if (otherDeckBpm && track?.bpm) {
      const target = otherDeckBpm * (otherDeckTempo || 1);
      setTempo(Math.max(0.92, Math.min(1.08, target / track.bpm)));
    }
  }, [otherDeckBpm, otherDeckTempo, track?.bpm]);

  const handleAutoLoop = useCallback((beats: number) => {
    if (!track?.bpm) return;
    const dur = (60 / (track.bpm * tempo)) * beats;
    setLoopIn(currentTime);
    setLoopOut(currentTime + dur);
    setIsLooping(true);
  }, [track?.bpm, tempo, currentTime]);

  const isDeckA = deckId === "A";

  return (
    <div
      id={`deck-${deckId}`}
      className="flex flex-col gap-4 p-5 rounded-2xl bg-gradient-to-br from-surface-light/80 to-surface border border-border relative overflow-hidden"
    >
      {/* Subtle colored top border glow */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`, opacity: 0.6 }}
      />

      {/* Header */}
      <div className="flex items-center justify-between min-h-[28px]">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="text-xs font-black px-2.5 py-1 rounded-md shrink-0"
            style={{ backgroundColor: color, color: "#000" }}
          >
            {deckId}
          </span>
          {track ? (
            <div className="min-w-0 truncate">
              <span className="text-sm font-semibold">{track.title}</span>
              <span className="text-sm text-muted ml-2">{track.artist}</span>
            </div>
          ) : (
            <span className="text-sm text-muted">No track loaded</span>
          )}
        </div>
        {track?.bpm && (
          <span className="font-mono text-xs font-bold text-muted tabular-nums shrink-0 ml-2">
            {Math.round(track.bpm * tempo * 10) / 10} BPM
          </span>
        )}
      </div>

      {/* Waveform */}
      <div ref={waveformRef}>
        <Waveform
          audioUrl={track?.file_path ?? null}
          color={color}
          isPlaying={isPlaying}
          onReady={(d) => setDuration(d)}
          onTimeUpdate={(t) => setCurrentTime(t)}
          onSeek={(t) => setCurrentTime(t)}
          onAudioElement={handleAudioElement}
          playbackRate={tempo}
          loopStart={isLooping ? loopIn : null}
          loopEnd={isLooping ? loopOut : null}
        />
      </div>

      {/* Transport + Tempo */}
      <div className="flex items-center justify-between gap-6">
        <TransportControls
          isPlaying={isPlaying}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onCue={handleCue}
          currentTime={currentTime}
          duration={duration}
          color={color}
        />
        <div className="flex-1 max-w-[260px]">
          <TempoSlider
            tempo={tempo}
            bpm={track?.bpm ?? null}
            color={color}
            onChange={setTempo}
            onSync={otherDeckBpm ? handleSync : undefined}
          />
        </div>
      </div>

      {/* Hot Cues + Loops */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <HotCues
          cuePoints={cuePoints}
          currentTime={currentTime}
          trackId={track?.id ?? null}
          onSetCue={handleSetCue}
          onJumpToCue={seekTo}
          onDeleteCue={handleDeleteCue}
        />
        <LoopControls
          loopIn={loopIn}
          loopOut={loopOut}
          isLooping={isLooping}
          currentTime={currentTime}
          bpm={track?.bpm ?? null}
          color={color}
          onSetLoopIn={setLoopIn}
          onSetLoopOut={(t) => { setLoopOut(t); setIsLooping(true); }}
          onToggleLoop={() => setIsLooping(!isLooping)}
          onAutoLoop={handleAutoLoop}
        />
      </div>

      {/* EQ + Volume */}
      <div className="flex items-center justify-between gap-6">
        <EQKnobs
          low={eqLow} mid={eqMid} high={eqHigh} color={color}
          onLowChange={setEqLow} onMidChange={setEqMid} onHighChange={setEqHigh}
        />
        <div className="flex-1 max-w-[240px]">
          <Slider value={volume} min={0} max={1} step={0.01} label="VOL" trackColor={color} onChange={setVolume} />
        </div>
      </div>
    </div>
  );
}
