import { prisma } from "@/lib/prisma";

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

type MenuWithRestaurant = Awaited<ReturnType<typeof loadAllMenus>>[number];

async function loadAllMenus() {
  return prisma.restaurantMenu.findMany({ include: { restaurant: true } });
}

export async function getAllRestaurantMenus() {
  return loadAllMenus();
}

export function matchRestaurantsForMenu(
  allMenus: MenuWithRestaurant[],
  menuTitle: string,
  limit = 3,
): MatchedRestaurant[] {
  const hits = allMenus.filter(
    (m) => menuTitle.includes(m.name) || m.name.includes(menuTitle),
  );

  const seenRestaurantIds = new Set<string>();
  const matches: MatchedRestaurant[] = [];

  for (const hit of hits) {
    if (seenRestaurantIds.has(hit.restaurantId)) continue;
    seenRestaurantIds.add(hit.restaurantId);
    matches.push({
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
    });
    if (matches.length >= limit) break;
  }

  return matches;
}
