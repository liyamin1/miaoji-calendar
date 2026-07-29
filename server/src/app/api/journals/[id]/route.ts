import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const journal = await prisma.journal.findUnique({
      where: { id },
      include: {
        entries: {
          orderBy: { date: "asc" },
          include: {
            images: {
              orderBy: { sortOrder: "asc" },
            },
          },
        },
      },
    });

    if (!journal) {
      return NextResponse.json({ error: "Journal not found" }, { status: 404 });
    }

    return NextResponse.json({ data: journal });
  } catch (error) {
    console.error("[GET /api/journals/:id]", error);
    return NextResponse.json(
      { error: "Failed to fetch journal" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    await prisma.journal.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/journals/:id]", error);
    return NextResponse.json(
      { error: "Failed to delete journal" },
      { status: 500 },
    );
  }
}
