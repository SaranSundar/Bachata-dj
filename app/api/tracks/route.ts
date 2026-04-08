import { NextResponse } from "next/server";
import { getAllTracks, insertTrack } from "@/lib/db";

export async function GET() {
  const tracks = getAllTracks();
  return NextResponse.json(tracks);
}

export async function POST(request: Request) {
  const body = await request.json();
  const track = insertTrack(body);
  return NextResponse.json(track, { status: 201 });
}
