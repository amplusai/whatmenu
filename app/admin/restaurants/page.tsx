import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import DeleteRestaurantButton from "@/components/admin/DeleteRestaurantButton";
import LogoutButton from "@/components/admin/LogoutButton";

export default async function AdminRestaurantsPage() {
  if (!(await isAdminAuthed())) redirect("/admin/login");

  const restaurants = await prisma.restaurant.findMany({
    include: { menus: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-orange-50">
      <section className="mx-auto max-w-2xl px-5 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">식당 관리</h1>
          <LogoutButton />
        </div>

        <Link
          href="/admin/restaurants/new"
          className="mb-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3 text-sm font-bold text-white shadow-md"
        >
          <Plus size={18} />
          새 식당 추가
        </Link>

        <div className="flex flex-col gap-3">
          {restaurants.length === 0 && (
            <p className="text-center text-sm text-gray-400">
              등록된 식당이 없습니다.
            </p>
          )}

          {restaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
            >
              <Link
                href={`/admin/restaurants/${restaurant.id}`}
                className="flex-1"
              >
                <p className="font-bold text-gray-900">{restaurant.name}</p>
                <p className="text-xs text-gray-500">
                  {restaurant.address} · {restaurant.tier} ·{" "}
                  {restaurant.menus.length}개 메뉴
                </p>
              </Link>
              <DeleteRestaurantButton id={restaurant.id} name={restaurant.name} />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
