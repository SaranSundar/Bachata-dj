import { NextResponse } from "next/server";
import { getTrack, updateTrack } from "@/lib/db";
import { detectBpm, generateWaveformPeaks } from "@/lib/analyze";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const track = getTrack(Number(id));
  if (!track) {
    return NextResponse.json({ error: "Track not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};

  // Detect BPM
  const bpm = await detectBpm(track.file_path);
  if (bpm) {
    updates.bpm = bpm;
  }

  // Generate waveform peaks
  const peaks = await generateWaveformPeaks(track.file_path);
  if (peaks.length > 0) {
    updates.waveform_peaks = peaks;
  }

  const updated = updateTrack(Number(id), updates as Parameters<typeof updateTrack>[1]);
  return NextResponse.json(updated);
}
