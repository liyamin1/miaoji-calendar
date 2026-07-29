import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_USER_ID, ensureDemoUser } from "@/lib/demo-user";

export async function GET() {
  try {
    await ensureDemoUser();

    const categories = await prisma.category.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { journals: true },
        },
      },
    });

    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDemoUser();

    const body = await request.json();
    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const category = await prisma.category.upsert({
      where: {
        userId_name: {
          userId: DEFAULT_USER_ID,
          name,
        },
      },
      update: { updatedAt: new Date() },
      create: {
        userId: DEFAULT_USER_ID,
        name,
      },
    });

    return NextResponse.json({ data: category }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/categories]", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 },
    );
  }
}
