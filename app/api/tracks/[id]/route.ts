import { NextResponse } from "next/server";
import { getTrack, updateTrack, deleteTrack } from "@/lib/db";
import fs from "fs";
import path from "path";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const track = getTrack(Number(id));
  if (!track) {
    return NextResponse.json({ error: "Track not found" }, { status: 404 });
  }
  return NextResponse.json(track);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const track = updateTrack(Number(id), body);
  if (!track) {
    return NextResponse.json({ error: "Track not found" }, { status: 404 });
  }
  return NextResponse.json(track);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const track = getTrack(Number(id));
  if (track) {
    // Delete the audio file
    const filePath = path.join(process.cwd(), "public", track.file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    deleteTrack(Number(id));
  }
  return NextResponse.json({ success: true });
}
