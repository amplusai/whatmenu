import { notFound } from "next/navigation";
import { Phone, MapPin, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug },
    include: { menus: true },
  });

  if (!restaurant) notFound();

  return (
    <main className="min-h-screen bg-orange-50">
      <section className="mx-auto max-w-md px-5 py-6">
        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">{restaurant.name}</h1>
          <p className="mt-1 text-sm text-gray-500">뭐먹지 AI 추천 식당</p>

          <div className="mt-4 flex flex-col gap-2 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-orange-500" />
              {restaurant.address}
            </div>
            {restaurant.hours && (
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-orange-500" />
                {restaurant.hours}
              </div>
            )}
            {restaurant.phone && (
              <div className="flex items-center gap-2">
                <Phone size={16} className="text-orange-500" />
                {restaurant.phone}
              </div>
            )}
          </div>
        </div>

        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-bold text-gray-900">메뉴</h2>
          <div className="flex flex-col gap-2">
            {restaurant.menus.map((menu) => (
              <div
                key={menu.id}
                className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2"
              >
                <span className="text-sm text-gray-800">{menu.name}</span>
                {menu.price && (
                  <span className="text-sm font-semibold text-gray-600">
                    {menu.price.toLocaleString()}원
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {restaurant.orderUrl ? (
          <a
            href={restaurant.orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center rounded-2xl bg-orange-500 py-4 text-lg font-bold text-white shadow-md active:scale-95"
          >
            주문하기
          </a>
        ) : restaurant.phone ? (
          <a
            href={`tel:${restaurant.phone}`}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-4 text-lg font-bold text-white shadow-md active:scale-95"
          >
            <Phone size={20} />
            전화로 주문하기
          </a>
        ) : (
          <p className="text-center text-sm text-gray-400">
            현재 온라인 주문을 지원하지 않는 매장입니다.
          </p>
        )}
      </section>
    </main>
  );
}
