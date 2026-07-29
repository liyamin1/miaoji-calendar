import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_USER_ID,
  ensureDemoUser,
  resolveCategoryId,
} from "@/lib/demo-user";

export async function GET(request: NextRequest) {
  try {
    await ensureDemoUser();

    const { searchParams } = new URL(request.url);
    const year = Number(searchParams.get("year"));
    const month = Number(searchParams.get("month"));
    const hasMonthFilter = year && month >= 1 && month <= 12;

    const monthRange = hasMonthFilter
      ? {
          gte: new Date(year, month - 1, 1),
          lte: new Date(year, month, 0),
        }
      : null;

    const journals = await prisma.journal.findMany({
      where: {
        userId: DEFAULT_USER_ID,
        ...(hasMonthFilter
          ? {
              entries: {
                some: {
                  date: monthRange!,
                },
              },
            }
          : {}),
      },
      orderBy: { updatedAt: "desc" },
      include: {
        category: true,
        entries: hasMonthFilter
          ? {
              where: { date: monthRange! },
              orderBy: { date: "desc" },
              select: { date: true },
            }
          : {
              orderBy: { date: "desc" },
              take: 1,
              select: { date: true },
            },
        _count: {
          select: { entries: true },
        },
      },
    });

    return NextResponse.json({ data: journals });
  } catch (error) {
    console.error("[GET /api/journals]", error);
    return NextResponse.json(
      { error: "Failed to fetch journals" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDemoUser();

    const body = await request.json();
    const { title, description, coverColor, categoryName, categoryId } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }

    const resolvedCategoryId = await resolveCategoryId(
      DEFAULT_USER_ID,
      categoryName,
      categoryId,
    );

    const journal = await prisma.journal.create({
      data: {
        userId: DEFAULT_USER_ID,
        title: title.trim(),
        description: description?.trim() || null,
        coverColor: coverColor || "#ff7f6b",
        categoryId: resolvedCategoryId,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({ data: journal }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/journals]", error);
    return NextResponse.json(
      { error: "Failed to create journal" },
      { status: 500 },
    );
  }
}
