import { NextResponse } from "next/server";
import { getCuePoints, setCuePoint, deleteCuePoint } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cues = getCuePoints(Number(id));
  return NextResponse.json(cues);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { slot, position, label, color } = await request.json();
  setCuePoint(Number(id), slot, position, label || "", color || "#ffffff");
  const cues = getCuePoints(Number(id));
  return NextResponse.json(cues);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { slot } = await request.json();
  deleteCuePoint(Number(id), slot);
  const cues = getCuePoints(Number(id));
  return NextResponse.json(cues);
}
