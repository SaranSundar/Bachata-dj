import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "bachatadj.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initDb(db);
  }
  return db;
}

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tracks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT DEFAULT '',
      duration REAL DEFAULT 0,
      bpm REAL,
      key_signature TEXT,
      file_path TEXT NOT NULL,
      file_size INTEGER DEFAULT 0,
      youtube_url TEXT,
      thumbnail_url TEXT,
      waveform_peaks TEXT,
      genre TEXT DEFAULT 'bachata',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cue_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
      position REAL NOT NULL,
      label TEXT DEFAULT '',
      color TEXT DEFAULT '#ffffff',
      slot INTEGER NOT NULL,
      UNIQUE(track_id, slot)
    );

    CREATE TABLE IF NOT EXISTS playlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS playlist_tracks (
      playlist_id INTEGER NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
      track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      PRIMARY KEY (playlist_id, track_id)
    );
  `);
}

export function getAllTracks() {
  const rows = getDb()
    .prepare("SELECT * FROM tracks ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(parseTrackRow);
}

export function getTrack(id: number) {
  const row = getDb().prepare("SELECT * FROM tracks WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? parseTrackRow(row) : null;
}

export function insertTrack(track: {
  title: string;
  artist: string;
  duration: number;
  file_path: string;
  file_size: number;
  youtube_url?: string;
  thumbnail_url?: string;
  waveform_peaks?: number[];
}) {
  const result = getDb()
    .prepare(
      `INSERT INTO tracks (title, artist, duration, file_path, file_size, youtube_url, thumbnail_url, waveform_peaks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      track.title,
      track.artist,
      track.duration,
      track.file_path,
      track.file_size,
      track.youtube_url ?? null,
      track.thumbnail_url ?? null,
      track.waveform_peaks ? JSON.stringify(track.waveform_peaks) : null
    );
  return getTrack(result.lastInsertRowid as number);
}

export function updateTrack(
  id: number,
  updates: Partial<{
    title: string;
    artist: string;
    bpm: number;
    key_signature: string;
    waveform_peaks: number[];
    genre: string;
  }>
) {
  const fields: string[] = [];
  const values: unknown[] = [];

  if (updates.title !== undefined) {
    fields.push("title = ?");
    values.push(updates.title);
  }
  if (updates.artist !== undefined) {
    fields.push("artist = ?");
    values.push(updates.artist);
  }
  if (updates.bpm !== undefined) {
    fields.push("bpm = ?");
    values.push(updates.bpm);
  }
  if (updates.key_signature !== undefined) {
    fields.push("key_signature = ?");
    values.push(updates.key_signature);
  }
  if (updates.waveform_peaks !== undefined) {
    fields.push("waveform_peaks = ?");
    values.push(JSON.stringify(updates.waveform_peaks));
  }
  if (updates.genre !== undefined) {
    fields.push("genre = ?");
    values.push(updates.genre);
  }

  if (fields.length === 0) return getTrack(id);

  values.push(id);
  getDb()
    .prepare(`UPDATE tracks SET ${fields.join(", ")} WHERE id = ?`)
    .run(...values);
  return getTrack(id);
}

export function deleteTrack(id: number) {
  getDb().prepare("DELETE FROM tracks WHERE id = ?").run(id);
}

export function getCuePoints(trackId: number) {
  return getDb()
    .prepare("SELECT * FROM cue_points WHERE track_id = ? ORDER BY slot")
    .all(trackId) as CuePointRow[];
}

export function setCuePoint(
  trackId: number,
  slot: number,
  position: number,
  label: string,
  color: string
) {
  getDb()
    .prepare(
      `INSERT OR REPLACE INTO cue_points (track_id, slot, position, label, color)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(trackId, slot, position, label, color);
}

export function deleteCuePoint(trackId: number, slot: number) {
  getDb()
    .prepare("DELETE FROM cue_points WHERE track_id = ? AND slot = ?")
    .run(trackId, slot);
}

interface CuePointRow {
  id: number;
  track_id: number;
  position: number;
  label: string;
  color: string;
  slot: number;
}

function parseTrackRow(row: Record<string, unknown>) {
  return {
    id: row.id as number,
    title: row.title as string,
    artist: row.artist as string,
    duration: row.duration as number,
    bpm: row.bpm as number | null,
    key: row.key_signature as string | null,
    file_path: row.file_path as string,
    file_size: row.file_size as number,
    youtube_url: row.youtube_url as string | null,
    thumbnail_url: row.thumbnail_url as string | null,
    waveform_peaks: row.waveform_peaks
      ? JSON.parse(row.waveform_peaks as string)
      : null,
    genre: row.genre as string | null,
    created_at: row.created_at as string,
  };
}
