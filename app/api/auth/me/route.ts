import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";
import { getTodayUsageCount, FREE_DAILY_LIMIT } from "@/lib/usage";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ user: null });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { subscription: true },
  });

  if (!user) {
    return NextResponse.json({ user: null });
  }

  const plan = user.subscription?.plan ?? "FREE";
  const usedToday = plan === "PLUS" ? 0 : await getTodayUsageCount(user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      nickname: user.nickname,
      profileImage: user.profileImage,
      plan,
      usedToday,
      dailyLimit: FREE_DAILY_LIMIT,
    },
  });
}
