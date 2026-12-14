import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  isMaintenanceNoticeEnabled,
  setMaintenanceNoticeEnabled,
} from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const enabled = await isMaintenanceNoticeEnabled();
    return NextResponse.json({ enabled });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch maintenance setting" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const isAdmin = (session?.user as any)?.role === "admin";
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const enabled = Boolean(body.enabled);

    await setMaintenanceNoticeEnabled(enabled);

    return NextResponse.json({ success: true, enabled });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update maintenance setting" },
      { status: 500 }
    );
  }
}
