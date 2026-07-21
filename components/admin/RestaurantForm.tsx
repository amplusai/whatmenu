"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { MENU_CATEGORIES } from "@/lib/menu-categories";

type MenuRow = { name: string; price: string; categories: string[] };

export type RestaurantFormValues = {
  slug: string;
  name: string;
  address: string;
  phone: string;
  hours: string;
  hasOwnSite: boolean;
  orderUrl: string;
  websiteUrl: string;
  tier: string;
  menus: MenuRow[];
};

const EMPTY_MENU_ROW: MenuRow = { name: "", price: "", categories: [] };

const emptyValues: RestaurantFormValues = {
  slug: "",
  name: "",
  address: "",
  phone: "",
  hours: "",
  hasOwnSite: true,
  orderUrl: "",
  websiteUrl: "",
  tier: "FREE",
  menus: [{ ...EMPTY_MENU_ROW }],
};

type RestaurantFormProps = {
  mode: "create" | "edit";
  restaurantId?: string;
  initialValues?: RestaurantFormValues;
};

export default function RestaurantForm({
  mode,
  restaurantId,
  initialValues,
}: RestaurantFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<RestaurantFormValues>(
    initialValues ?? emptyValues,
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateMenu = (index: number, patch: Partial<MenuRow>) => {
    setValues((v) => ({
      ...v,
      menus: v.menus.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  };

  const toggleCategory = (index: number, category: string) => {
    setValues((v) => ({
      ...v,
      menus: v.menus.map((m, i) => {
        if (i !== index) return m;
        const has = m.categories.includes(category);
        return {
          ...m,
          categories: has
            ? m.categories.filter((c) => c !== category)
            : [...m.categories, category],
        };
      }),
    }));
  };

  const addMenuRow = () =>
    setValues((v) => ({ ...v, menus: [...v.menus, { ...EMPTY_MENU_ROW }] }));

  const removeMenuRow = (index: number) =>
    setValues((v) => ({
      ...v,
      menus: v.menus.filter((_, i) => i !== index),
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      slug: values.slug.trim(),
      name: values.name.trim(),
      address: values.address.trim(),
      phone: values.phone.trim() || null,
      hours: values.hours.trim() || null,
      hasOwnSite: values.hasOwnSite,
      orderUrl: values.orderUrl.trim() || null,
      websiteUrl: values.websiteUrl.trim() || null,
      tier: values.tier,
      menus: values.menus
        .filter((m) => m.name.trim())
        .map((m) => ({
          name: m.name.trim(),
          price: m.price.trim() ? Number(m.price) : null,
          categories: m.categories,
        })),
    };

    const url =
      mode === "create"
        ? "/api/admin/restaurants"
        : `/api/admin/restaurants/${restaurantId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "저장하지 못했습니다.");
      setSaving(false);
      return;
    }

    router.push("/admin/restaurants");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-gray-900">기본 정보</h2>

        <div className="grid gap-3">
          <label className="text-sm text-gray-700">
            slug (URL에 쓰일 고유 값, 예: sae-sikdang)
            <input
              required
              value={values.slug}
              onChange={(e) => setValues((v) => ({ ...v, slug: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700">
            식당 이름
            <input
              required
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="text-sm text-gray-700">
            주소
            <input
              required
              value={values.address}
              onChange={(e) => setValues((v) => ({ ...v, address: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm text-gray-700">
              전화번호
              <input
                value={values.phone}
                onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm text-gray-700">
              영업시간
              <input
                value={values.hours}
                onChange={(e) => setValues((v) => ({ ...v, hours: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="text-sm text-gray-700">
            등급 (tier)
            <select
              value={values.tier}
              onChange={(e) => setValues((v) => ({ ...v, tier: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="FREE">FREE</option>
              <option value="BOOST">BOOST</option>
              <option value="MAIN">MAIN</option>
              <option value="BANNER">BANNER</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={values.hasOwnSite}
              onChange={(e) =>
                setValues((v) => ({ ...v, hasOwnSite: e.target.checked }))
              }
            />
            자체 웹사이트/주문 링크가 있음
          </label>

          {values.hasOwnSite && (
            <>
              <label className="text-sm text-gray-700">
                주문 링크 (orderUrl)
                <input
                  value={values.orderUrl}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, orderUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm text-gray-700">
                웹사이트 (orderUrl 없을 때 대신 사용)
                <input
                  value={values.websiteUrl}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, websiteUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </label>
            </>
          )}
          {!values.hasOwnSite && (
            <p className="text-xs text-gray-400">
              자체 사이트가 없으면 /store/{values.slug || "slug"} 페이지가 자동으로
              생성됩니다.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">메뉴</h2>
          <button
            type="button"
            onClick={addMenuRow}
            className="flex items-center gap-1 rounded-lg bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-600"
          >
            <Plus size={14} />
            메뉴 추가
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {values.menus.map((menu, index) => (
            <div key={index} className="rounded-2xl bg-gray-50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <input
                  placeholder="메뉴 이름"
                  value={menu.name}
                  onChange={(e) => updateMenu(index, { name: e.target.value })}
                  className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
                <input
                  placeholder="가격"
                  type="number"
                  value={menu.price}
                  onChange={(e) => updateMenu(index, { price: e.target.value })}
                  className="w-24 rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeMenuRow(index)}
                  className="text-gray-400"
                  aria-label="메뉴 삭제"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {MENU_CATEGORIES.map((category) => (
                  <label
                    key={category}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${
                      menu.categories.includes(category)
                        ? "border-orange-500 bg-orange-500 text-white"
                        : "border-gray-200 bg-white text-gray-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={menu.categories.includes(category)}
                      onChange={() => toggleCategory(index, category)}
                    />
                    {category}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-2xl bg-orange-500 py-4 text-lg font-bold text-white shadow-md disabled:opacity-60"
      >
        {saving ? "저장 중..." : mode === "create" ? "식당 추가" : "저장"}
      </button>
    </form>
  );
}
