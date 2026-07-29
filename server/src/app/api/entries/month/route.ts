import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_USER_ID, ensureDemoUser } from "@/lib/demo-user";

export async function GET(request: NextRequest) {
  try {
    await ensureDemoUser();

    const { searchParams } = new URL(request.url);
    const year = Number(searchParams.get("year"));
    const month = Number(searchParams.get("month"));

    if (!year || !month || month < 1 || month > 12) {
      return NextResponse.json(
        { error: "year and month are required" },
        { status: 400 },
      );
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const entries = await prisma.entry.findMany({
      where: {
        journal: { userId: DEFAULT_USER_ID },
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        journal: {
          include: {
            category: true,
          },
        },
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: [{ date: "desc" }, { updatedAt: "desc" }],
    });

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("[GET /api/entries/month]", error);
    return NextResponse.json(
      { error: "Failed to fetch month entries" },
      { status: 500 },
    );
  }
}
