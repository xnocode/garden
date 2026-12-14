import { NextResponse } from "next/server";
import { getTotalVisitors } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  const totalVisitors = await getTotalVisitors();
  return NextResponse.json({ totalVisitors });
}
