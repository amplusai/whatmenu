import { NextResponse } from "next/server";
import { isAdminAuthed } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

type MenuInput = { name: string; price: number | null; categories: string[] };

type RestaurantInput = {
  slug: string;
  name: string;
  address: string;
  phone: string | null;
  hours: string | null;
  hasOwnSite: boolean;
  orderUrl: string | null;
  websiteUrl: string | null;
  tier: string;
  menus: MenuInput[];
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const body: RestaurantInput = await request.json();

  if (!body.slug?.trim() || !body.name?.trim() || !body.address?.trim()) {
    return NextResponse.json(
      { error: "slug, name, address는 필수입니다." },
      { status: 400 },
    );
  }

  try {
    await prisma.restaurantMenu.deleteMany({ where: { restaurantId: id } });
    const restaurant = await prisma.restaurant.update({
      where: { id },
      data: {
        slug: body.slug.trim(),
        name: body.name.trim(),
        address: body.address.trim(),
        phone: body.phone || null,
        hours: body.hours || null,
        hasOwnSite: body.hasOwnSite,
        orderUrl: body.orderUrl || null,
        websiteUrl: body.websiteUrl || null,
        tier: body.tier || "FREE",
        menus: {
          create: body.menus
            .filter((m) => m.name.trim())
            .map((m) => ({
              name: m.name.trim(),
              price: m.price ?? null,
              categories: m.categories.length ? m.categories.join(",") : null,
            })),
        },
      },
    });
    return NextResponse.json({ restaurant });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { error: "이미 사용 중인 slug입니다." },
        { status: 409 },
      );
    }
    console.error("[admin:restaurant-update:failed]", error);
    return NextResponse.json({ error: "식당을 저장하지 못했습니다." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.restaurantMenu.deleteMany({ where: { restaurantId: id } });
    await prisma.restaurant.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin:restaurant-delete:failed]", error);
    return NextResponse.json({ error: "식당을 삭제하지 못했습니다." }, { status: 500 });
  }
}
