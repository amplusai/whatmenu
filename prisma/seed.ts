import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const restaurants = [
  {
    slug: "eomma-son-sikdang",
    name: "엄마손식당",
    address: "광주 첨단지구",
    phone: "062-111-2222",
    hours: "11:00 ~ 21:00",
    hasOwnSite: true,
    orderUrl: "https://example.com/order/eomma-son-sikdang",
    menus: [
      { name: "제육볶음", price: 9000, categories: "매콤한 음식,고기요리" },
      { name: "된장찌개", price: 7000, categories: "국물요리" },
    ],
  },
  {
    slug: "jangdokdae",
    name: "장독대",
    address: "광주 첨단지구",
    phone: "062-222-3333",
    hours: "10:30 ~ 20:30",
    hasOwnSite: true,
    orderUrl: "https://example.com/order/jangdokdae",
    menus: [
      { name: "김치찌개", price: 8000, categories: "국물요리,매콤한 음식" },
      { name: "순두부찌개", price: 8000, categories: "국물요리" },
    ],
  },
  {
    slug: "uriwjip-baekban",
    name: "우리집백반",
    address: "광주 수완지구",
    phone: "062-333-4444",
    hours: "11:00 ~ 20:00",
    hasOwnSite: false,
    menus: [
      { name: "소고기무국", price: 7000, categories: "국물요리,고기요리" },
      { name: "제육볶음", price: 8500, categories: "매콤한 음식,고기요리" },
    ],
  },
  {
    slug: "guksu-maeul",
    name: "국수마을",
    address: "광주 상무지구",
    phone: "062-444-5555",
    hours: "11:00 ~ 21:00",
    hasOwnSite: true,
    orderUrl: "https://example.com/order/guksu-maeul",
    menus: [
      { name: "잔치국수", price: 6000, categories: "면요리,가볍게 먹기" },
      { name: "비빔국수", price: 6500, categories: "면요리,매콤한 음식" },
      { name: "칼국수", price: 8000, categories: "면요리,국물요리" },
    ],
  },
  {
    slug: "deundeunhan-sikdang",
    name: "든든한식당",
    address: "광주 수완지구",
    phone: "062-555-6666",
    hours: "11:30 ~ 22:00",
    hasOwnSite: false,
    menus: [
      { name: "닭볶음탕", price: 22000, categories: "매콤한 음식,고기요리" },
      { name: "어묵탕", price: 9000, categories: "국물요리" },
      { name: "북엇국", price: 8000, categories: "국물요리" },
    ],
  },
  {
    slug: "geonganghan-hanggi",
    name: "건강한한끼",
    address: "광주 첨단지구",
    phone: "062-666-7777",
    hours: "08:00 ~ 20:00",
    hasOwnSite: true,
    orderUrl: "https://example.com/order/geonganghan-hanggi",
    menus: [
      // AI가 재료 기반으로 "연어 맑은탕", "닭가슴살 야채볶음"처럼 요리명을
      // 스스로 창작하는 경우가 많아서, 정식 요리명 대신 재료 키워드로
      // 등록해 실제 추천 문구와 겹칠 확률을 높인다.
      { name: "연어", price: 14000, categories: "가볍게 먹기" },
      { name: "닭가슴살", price: 9000, categories: "가볍게 먹기,고기요리" },
    ],
  },
];

async function main() {
  for (const r of restaurants) {
    const { menus, slug, ...restaurant } = r;
    const existing = await prisma.restaurant.findUnique({ where: { slug } });

    if (!existing) {
      await prisma.restaurant.create({
        data: { slug, ...restaurant, menus: { create: menus } },
      });
      continue;
    }

    // Re-sync menus (incl. categories) for restaurants seeded before this
    // field existed, instead of silently skipping them.
    await prisma.restaurantMenu.deleteMany({ where: { restaurantId: existing.id } });
    await prisma.restaurant.update({
      where: { id: existing.id },
      data: { ...restaurant, menus: { create: menus } },
    });
  }
  console.log(`Seeded ${restaurants.length} restaurants (menus re-synced for existing slugs).`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
