"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function DeleteRestaurantButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`"${name}"을(를) 삭제할까요?`)) return;
    const res = await fetch(`/api/admin/restaurants/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else alert("삭제하지 못했습니다.");
  };

  return (
    <button
      onClick={handleDelete}
      className="text-gray-400 hover:text-red-500"
      aria-label="삭제"
    >
      <Trash2 size={18} />
    </button>
  );
}
