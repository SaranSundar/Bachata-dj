import { NextResponse } from "next/server";
import { downloadFromYoutube } from "@/lib/yt-dlp";
import { insertTrack, updateTrack } from "@/lib/db";
import { detectBpm, generateWaveformPeaks } from "@/lib/analyze";

export async function POST(request: Request) {
  const { url } = await request.json();

  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  // Validate YouTube URL
  const ytRegex =
    /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)/;
  if (!ytRegex.test(url)) {
    return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });
  }

  try {
    const result = await downloadFromYoutube(url);

    // Save to database
    const track = insertTrack({
      title: result.title,
      artist: result.artist,
      duration: result.duration,
      file_path: result.filePath,
      file_size: result.fileSize,
      youtube_url: result.youtubeUrl,
      thumbnail_url: result.thumbnailUrl,
    });

    if (track) {
      // Analyze in background (don't await - let it finish async)
      analyzeTrack(track.id, result.filePath).catch(console.error);
    }

    return NextResponse.json(track, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Download failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function analyzeTrack(trackId: number, filePath: string) {
  const updates: Record<string, unknown> = {};

  const bpm = await detectBpm(filePath);
  if (bpm) updates.bpm = bpm;

  const peaks = await generateWaveformPeaks(filePath);
  if (peaks.length > 0) updates.waveform_peaks = peaks;

  if (Object.keys(updates).length > 0) {
    updateTrack(trackId, updates as Parameters<typeof updateTrack>[1]);
  }
}
