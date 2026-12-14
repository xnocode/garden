import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const noteSlug = searchParams.get("noteSlug");

    if (!noteSlug) {
      return NextResponse.json(
        { error: "noteSlug query parameter is required." },
        { status: 400 }
      );
    }

    const comments = await db.comment.findMany({
      where: {
        noteSlug,
        parentId: null,
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            role: true,
          },
        },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                role: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ comments }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to load comments." },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json({ error: "Comments are read-only." }, { status: 403 });
}

export async function DELETE() {
  return NextResponse.json({ error: "Comments are read-only." }, { status: 403 });
}
