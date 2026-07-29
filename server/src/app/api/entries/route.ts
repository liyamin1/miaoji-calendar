import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MAX_IMAGES = 9;

function normalizeImages(images: unknown): string[] {
  if (!Array.isArray(images)) return [];

  return images
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, MAX_IMAGES);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { journalId, date, content, mood } = body;
    const images = normalizeImages(body.images);

    if (!journalId || !date || !content?.trim()) {
      return NextResponse.json(
        { error: "journalId, date and content are required" },
        { status: 400 },
      );
    }

    const entryDate = new Date(date);

    const entry = await prisma.entry.upsert({
      where: {
        journalId_date: {
          journalId,
          date: entryDate,
        },
      },
      update: {
        content: content.trim(),
        mood: mood || null,
      },
      create: {
        journalId,
        date: entryDate,
        content: content.trim(),
        mood: mood || null,
      },
    });

    await prisma.entryImage.deleteMany({ where: { entryId: entry.id } });

    if (images.length > 0) {
      await prisma.entryImage.createMany({
        data: images.map((url, index) => ({
          entryId: entry.id,
          url,
          sortOrder: index,
        })),
      });
    }

    await prisma.journal.update({
      where: { id: journalId },
      data: { updatedAt: new Date() },
    });

    const result = await prisma.entry.findUnique({
      where: { id: entry.id },
      include: {
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/entries]", error);
    return NextResponse.json(
      { error: "Failed to save entry" },
      { status: 500 },
    );
  }
}
