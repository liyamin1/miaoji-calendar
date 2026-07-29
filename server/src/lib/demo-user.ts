import { prisma } from "@/lib/prisma";

export const DEFAULT_USER_ID = "demo-user";

export async function ensureDemoUser() {
  return prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: {
      id: DEFAULT_USER_ID,
      nickname: "妙记用户",
    },
  });
}

export async function resolveCategoryId(
  userId: string,
  categoryName?: string | null,
  categoryId?: string | null,
) {
  const name = categoryName?.trim();
  if (name) {
    const category = await prisma.category.upsert({
      where: {
        userId_name: {
          userId,
          name,
        },
      },
      update: { updatedAt: new Date() },
      create: {
        userId,
        name,
      },
    });
    return category.id;
  }

  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId },
    });
    if (category) return category.id;
  }

  return null;
}
