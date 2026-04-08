import { spawn } from "child_process";
import path from "path";
import fs from "fs";

const TRACKS_DIR = path.join(process.cwd(), "public", "tracks");

export interface DownloadResult {
  filePath: string;
  title: string;
  artist: string;
  duration: number;
  thumbnailUrl: string;
  youtubeUrl: string;
  fileSize: number;
}

export async function downloadFromYoutube(
  url: string,
  onProgress?: (percent: number, status: string) => void
): Promise<DownloadResult> {
  if (!fs.existsSync(TRACKS_DIR)) {
    fs.mkdirSync(TRACKS_DIR, { recursive: true });
  }

  // First, get metadata
  const metadata = await getVideoMetadata(url);

  const outputTemplate = path.join(TRACKS_DIR, `${metadata.id}.%(ext)s`);

  // Download audio in best quality
  return new Promise((resolve, reject) => {
    const args = [
      "-x",
      "--audio-format",
      "wav",
      "--audio-quality",
      "0",
      "--no-playlist",
      "--newline",
      "-o",
      outputTemplate,
      url,
    ];

    const proc = spawn("yt-dlp", args);
    let stderr = "";

    proc.stdout.on("data", (data: Buffer) => {
      const line = data.toString().trim();
      // Parse progress from yt-dlp output
      const match = line.match(/\[download\]\s+([\d.]+)%/);
      if (match && onProgress) {
        onProgress(parseFloat(match[1]), "downloading");
      }
      if (line.includes("[ExtractAudio]") && onProgress) {
        onProgress(95, "converting");
      }
    });

    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`yt-dlp failed: ${stderr}`));
        return;
      }

      const filePath = path.join(TRACKS_DIR, `${metadata.id}.wav`);

      if (!fs.existsSync(filePath)) {
        // Try to find the actual output file
        const files = fs
          .readdirSync(TRACKS_DIR)
          .filter((f) => f.startsWith(metadata.id));
        if (files.length > 0) {
          const actualPath = path.join(TRACKS_DIR, files[0]);
          const stats = fs.statSync(actualPath);
          resolve({
            filePath: `/tracks/${files[0]}`,
            title: metadata.title,
            artist: metadata.artist,
            duration: metadata.duration,
            thumbnailUrl: metadata.thumbnail,
            youtubeUrl: url,
            fileSize: stats.size,
          });
          return;
        }
        reject(new Error("Downloaded file not found"));
        return;
      }

      const stats = fs.statSync(filePath);
      resolve({
        filePath: `/tracks/${metadata.id}.wav`,
        title: metadata.title,
        artist: metadata.artist,
        duration: metadata.duration,
        thumbnailUrl: metadata.thumbnail,
        youtubeUrl: url,
        fileSize: stats.size,
      });
    });
  });
}

interface VideoMetadata {
  id: string;
  title: string;
  artist: string;
  duration: number;
  thumbnail: string;
}

async function getVideoMetadata(url: string): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const args = [
      "--dump-json",
      "--no-download",
      "--no-playlist",
      url,
    ];

    const proc = spawn("yt-dlp", args);
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });

    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Failed to get metadata: ${stderr}`));
        return;
      }

      try {
        const info = JSON.parse(stdout);
        // Try to parse artist - title from the video title
        const { artist, title } = parseTitle(
          info.title,
          info.artist || info.uploader
        );

        resolve({
          id: info.id,
          title,
          artist,
          duration: info.duration || 0,
          thumbnail: info.thumbnail || "",
        });
      } catch (e) {
        reject(new Error(`Failed to parse metadata: ${e}`));
      }
    });
  });
}

function parseTitle(
  rawTitle: string,
  fallbackArtist: string
): { artist: string; title: string } {
  // Common patterns: "Artist - Title", "Artist — Title", "Artist | Title"
  const separators = [" - ", " — ", " – ", " | "];

  for (const sep of separators) {
    const idx = rawTitle.indexOf(sep);
    if (idx > 0) {
      return {
        artist: rawTitle.substring(0, idx).trim(),
        title: rawTitle.substring(idx + sep.length).trim(),
      };
    }
  }

  return { artist: fallbackArtist || "Unknown Artist", title: rawTitle };
}
