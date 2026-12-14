import { NextResponse } from "next/server";
import { isTaskwarriorPublic } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const isPublic = await isTaskwarriorPublic();
    return NextResponse.json({ publicTasks: isPublic });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch task settings" },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
}
