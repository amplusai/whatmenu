import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";
import { chargeBillingKey, issueBillingKey, PLUS_PLAN_PRICE } from "@/lib/toss";

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { authKey, customerKey } = await request.json();
  if (!authKey || !customerKey || customerKey !== userId) {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  try {
    const { billingKey } = await issueBillingKey(authKey, customerKey);

    const orderId = `whatmenu-plus-${userId}-${Date.now()}`;
    await chargeBillingKey({
      billingKey,
      customerKey,
      amount: PLUS_PLAN_PRICE,
      orderId,
      orderName: "whatmenu Plus 월 구독",
    });

    const currentPeriodEnd = new Date();
    currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

    await prisma.subscription.upsert({
      where: { userId },
      update: {
        plan: "PLUS",
        status: "ACTIVE",
        billingKey,
        customerKey,
        currentPeriodEnd,
      },
      create: {
        userId,
        plan: "PLUS",
        status: "ACTIVE",
        billingKey,
        customerKey,
        currentPeriodEnd,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "구독 처리에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
