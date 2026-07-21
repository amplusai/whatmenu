import { notFound, redirect } from "next/navigation";
import { isAdminAuthed } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import RestaurantForm from "@/components/admin/RestaurantForm";

export default async function EditRestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAdminAuthed())) redirect("/admin/login");

  const { id } = await params;
  const restaurant = await prisma.restaurant.findUnique({
    where: { id },
    include: { menus: true },
  });

  if (!restaurant) notFound();

  return (
    <main className="min-h-screen bg-orange-50">
      <section className="mx-auto max-w-2xl px-5 py-6">
        <h1 className="mb-6 text-xl font-bold text-gray-900">{restaurant.name} 수정</h1>
        <RestaurantForm
          mode="edit"
          restaurantId={restaurant.id}
          initialValues={{
            slug: restaurant.slug,
            name: restaurant.name,
            address: restaurant.address,
            phone: restaurant.phone ?? "",
            hours: restaurant.hours ?? "",
            hasOwnSite: restaurant.hasOwnSite,
            orderUrl: restaurant.orderUrl ?? "",
            websiteUrl: restaurant.websiteUrl ?? "",
            tier: restaurant.tier,
            menus: restaurant.menus.length
              ? restaurant.menus.map((m) => ({
                  name: m.name,
                  price: m.price?.toString() ?? "",
                  categories: m.categories ? m.categories.split(",") : [],
                }))
              : [{ name: "", price: "", categories: [] }],
          }}
        />
      </section>
    </main>
  );
}
