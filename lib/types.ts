export interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number;
  bpm: number | null;
  key: string | null;
  file_path: string;
  file_size: number;
  youtube_url: string | null;
  thumbnail_url: string | null;
  waveform_peaks: number[] | null;
  genre: string | null;
  created_at: string;
}

export interface CuePoint {
  id: number;
  track_id: number;
  position: number; // seconds
  label: string;
  color: string;
  slot: number; // 1-4
}

export interface Playlist {
  id: number;
  name: string;
  created_at: string;
}

export interface DeckState {
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  volume: number; // 0-1
  tempo: number; // 0.92-1.08 (±8%)
  eqLow: number; // -12 to 12 dB
  eqMid: number;
  eqHigh: number;
  cuePoints: CuePoint[];
  loopIn: number | null;
  loopOut: number | null;
  isLooping: boolean;
}

export interface DownloadProgress {
  status: "downloading" | "converting" | "analyzing" | "done" | "error";
  percent: number;
  title?: string;
  error?: string;
}
