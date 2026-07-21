import { prisma } from "@/lib/prisma";
import { CRAVING_OPTIONS } from "@/lib/menu-categories";

export type MatchedRestaurant = {
  id: string;
  slug: string;
  name: string;
  address: string;
  phone: string | null;
  orderUrl: string | null;
  websiteUrl: string | null;
  hasOwnSite: boolean;
  menuName: string;
  price: number | null;
};

// app/page.tsx의 "오늘 어떤 게 당기세요" 옵션 라벨 -> RestaurantMenu.categories에
// 저장된 태그. 이모지를 뗀 순수 텍스트로 매칭한다.
const CRAVING_TO_CATEGORY: Record<string, string> = Object.fromEntries(
  CRAVING_OPTIONS.map((c) => [`${c.emoji} ${c.label}`, c.label]),
);

type MenuWithRestaurant = Awaited<ReturnType<typeof loadAllMenus>>[number];

async function loadAllMenus() {
  return prisma.restaurantMenu.findMany({ include: { restaurant: true } });
}

export async function getAllRestaurantMenus() {
  return loadAllMenus();
}

function toMatchedRestaurant(hit: MenuWithRestaurant): MatchedRestaurant {
  return {
    id: hit.restaurant.id,
    slug: hit.restaurant.slug,
    name: hit.restaurant.name,
    address: hit.restaurant.address,
    phone: hit.restaurant.phone,
    orderUrl: hit.restaurant.orderUrl,
    websiteUrl: hit.restaurant.websiteUrl,
    hasOwnSite: hit.restaurant.hasOwnSite,
    menuName: hit.name,
    price: hit.price,
  };
}

export function matchRestaurantsForMenu(
  allMenus: MenuWithRestaurant[],
  menuTitle: string,
  craving?: string,
  limit = 3,
): MatchedRestaurant[] {
  const seenRestaurantIds = new Set<string>();
  const matches: MatchedRestaurant[] = [];

  const addHit = (hit: MenuWithRestaurant) => {
    if (seenRestaurantIds.has(hit.restaurantId)) return;
    seenRestaurantIds.add(hit.restaurantId);
    matches.push(toMatchedRestaurant(hit));
  };

  const exactHits = allMenus.filter(
    (m) => menuTitle.includes(m.name) || m.name.includes(menuTitle),
  );
  for (const hit of exactHits) {
    if (matches.length >= limit) break;
    addHit(hit);
  }

  // 정확히 겹치는 메뉴가 부족하면, 2단계에서 고른 "당기는 맛"과 같은 카테고리의
  // 메뉴로 채운다 (예: 매콤한 음식을 골랐으면 다른 매콤한 메뉴도 추천).
  const category = craving ? CRAVING_TO_CATEGORY[craving] : undefined;
  if (category && matches.length < limit) {
    const categoryHits = allMenus.filter((m) =>
      m.categories?.split(",").includes(category),
    );
    for (const hit of categoryHits) {
      if (matches.length >= limit) break;
      addHit(hit);
    }
  }

  // 그래도 부족하면 같은 메뉴가 아니어도 근처에서 먹을 수 있는 다른 메뉴로
  // 채운다 (다양하게 먹고 싶은 사람들을 위한 대안 추천).
  if (matches.length < limit) {
    for (const hit of allMenus) {
      if (matches.length >= limit) break;
      addHit(hit);
    }
  }

  return matches;
}
