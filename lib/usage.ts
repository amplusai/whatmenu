import { prisma } from "@/lib/prisma";

export const FREE_DAILY_LIMIT = 3;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getTodayUsageCount(userId: string): Promise<number> {
  const log = await prisma.usageLog.findUnique({
    where: { userId_date: { userId, date: todayKey() } },
  });
  return log?.count ?? 0;
}

export async function incrementTodayUsage(userId: string): Promise<void> {
  const date = todayKey();
  await prisma.usageLog.upsert({
    where: { userId_date: { userId, date } },
    update: { count: { increment: 1 } },
    create: { userId, date, count: 1 },
  });
}

export async function isPlusMember(userId: string): Promise<boolean> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });
  return (
    subscription?.plan === "PLUS" && subscription.status === "ACTIVE"
  );
}
