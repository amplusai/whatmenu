import { redirect } from "next/navigation";
import { isAdminAuthed } from "@/lib/admin-auth";
import RestaurantForm from "@/components/admin/RestaurantForm";

export default async function NewRestaurantPage() {
  if (!(await isAdminAuthed())) redirect("/admin/login");

  return (
    <main className="min-h-screen bg-orange-50">
      <section className="mx-auto max-w-2xl px-5 py-6">
        <h1 className="mb-6 text-xl font-bold text-gray-900">새 식당 추가</h1>
        <RestaurantForm mode="create" />
      </section>
    </main>
  );
}
