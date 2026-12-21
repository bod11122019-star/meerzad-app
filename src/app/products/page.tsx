"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  Plus,
  ShieldCheck,
  Snowflake,
  Sparkles,
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import { MADINAH_DISTRICTS } from "@/data/madinah-districts";
import {
  MEERZAD_CATALOG,
  type CatalogCategory,
  type CatalogItem,
} from "@/data/meerzad-catalog";
import {
  loadSmartCartLines,
  saveSmartCartLines,
} from "@/lib/smart-order-cart";

const CATEGORIES: CatalogCategory[] = [
  "الكل",
  "البن والحليب",
  "التغليف والأكواب",
  "الإعاشة والمجمدات",
  "الزيوت والمواد الجافة",
];

export default function ProductsPage() {
  const [selectedDistrictId, setSelectedDistrictId] = useState("uhud");
  const [selectedCategory, setSelectedCategory] =
    useState<CatalogCategory>("الكل");
  const [query, setQuery] = useState("");
  const [coldChainOnly, setColdChainOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">(
    "featured"
  );
  const [toast, setToast] = useState<string | null>(null);

  const selectedDistrict = useMemo(
    () =>
      MADINAH_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      MADINAH_DISTRICTS[0],
    [selectedDistrictId]
  );

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MEERZAD_CATALOG.filter((item) => {
      const matchesDistrict = item.supportedDistrictIds.includes(
        selectedDistrict.id
      );
      const matchesCategory =
        selectedCategory === "الكل" || item.category === selectedCategory;
      const matchesCold = !coldChainOnly || item.coldChain;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesDistrict && matchesCategory && matchesCold && matchesQuery;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.unitPriceSar - b.unitPriceSar);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.unitPriceSar - a.unitPriceSar);
    }
    return list;
  }, [selectedDistrict.id, selectedCategory, coldChainOnly, query, sortBy]);

  function handleAddToCart(item: CatalogItem) {
    const current = loadSmartCartLines() ?? [];
    const existing = current.find((l) => l.name === item.name);
    const next = existing
      ? current.map((l) =>
          l.name === item.name ? { ...l, qty: l.qty + 1 } : l
        )
      : [
          ...current,
          {
            id: `${item.sku}-${Date.now()}`,
            supplier: item.supplier,
            supplierMinOrder: item.supplierMinOrder,
            name: item.name,
            unit: item.unit,
            unitPrice: item.unitPriceSar,
            qty: 1,
          },
        ];

    saveSmartCartLines(next);
    window.dispatchEvent(new Event("storage"));
    setToast(`تمت إضافة "${item.name}" إلى السلة المجمعة.`);
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <StorefrontHeader
        searchValue={query}
        onSearchChange={setQuery}
        districtLabel={selectedDistrict.name}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-7">
        {/* بانر علوي فاتح بأسلوب المتاجر الاحترافية */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-l from-[#13294B] via-[#1B3A6B] to-[#E6533C] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4 text-[#FFD1C7]" />
                <span>كتالوج الجملة المعتمد — المدينة المنورة</span>
              </div>
              <h1 className="text-2xl font-black sm:text-3xl">
                منتجات التوريد للمقاهي والمطاعم والمطابخ الاحترافية
              </h1>
              <p className="text-sm text-slate-100/90">
                أسعار جملة مباشرة، تجميع تلقائي حسب المورد، وتوصيل مجدول إلى{" "}
                <strong className="underline">{selectedDistrict.name}</strong> خلال ~
                {selectedDistrict.etaMinutes} دقيقة.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/smart-order"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#13294B] transition hover:bg-slate-100"
              >
                <Sparkles className="h-4 w-4 text-[#E6533C]" />
                <span>تجهيز طلب بصورة فاتورة</span>
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E6533C] px-4 py-2.5 text-sm font-extrabold text-white ring-1 ring-white/30 transition hover:bg-[#cf452f]"
              >
                <span>مراجعة السلة المجمعة</span>
              </Link>
            </div>
          </div>
        </section>

        {toast && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {toast}
            </span>
            <div className="flex items-center gap-3">
              <Link
                href="/cart"
                className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white"
              >
                فتح السلة
              </Link>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        {/* شريط الفلاتر */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-[#E6533C]" />
                <span>حي التوصيل في المدينة المنورة</span>
              </label>
              <select
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-[#E6533C] focus:outline-none"
              >
                {MADINAH_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {d.sector}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                ترتيب الأسعار
              </label>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "featured" | "price_asc" | "price_desc"
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-[#E6533C] focus:outline-none"
              >
                <option value="featured">الأكثر طلباً</option>
                <option value="price_asc">السعر: من الأقل إلى الأعلى</option>
                <option value="price_desc">السعر: من الأعلى إلى الأقل</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-[#F7F8FA] px-4 py-2.5 text-sm font-semibold text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <Snowflake className="h-4 w-4 text-sky-600" />
                  سلسلة تبريد فقط
                </span>
                <input
                  type="checkbox"
                  checked={coldChainOnly}
                  onChange={(e) => setColdChainOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#E6533C]"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#E6533C] text-white shadow-sm"
                        : "border border-slate-200 bg-[#F7F8FA] text-slate-700 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-semibold text-slate-500">
              النتائج: {products.length} صنف
            </span>
          </div>
        </section>

        {/* شبكة المنتجات */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((item) => (
            <article
              key={item.sku}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#E6533C]/50 hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-600">
                    {item.sku}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.coldChain && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 font-bold text-sky-700 ring-1 ring-sky-200">
                        <Snowflake className="h-3 w-3" />
                        مبرد
                      </span>
                    )}
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700 ring-1 ring-emerald-200">
                      {item.stockStatus}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-[#E6533C]">
                    {item.category}
                  </span>
                  <h2 className="mt-0.5 text-base font-extrabold text-[#13294B]">
                    {item.name}
                  </h2>
                </div>

                <p className="text-xs text-slate-500">
                  المورد: <strong className="text-slate-700">{item.supplier}</strong> · حد أدنى{" "}
                  {item.supplierMinOrder.toLocaleString()} ر.س
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <span className="text-lg font-black text-[#13294B]">
                    {item.unitPriceSar.toLocaleString()} ر.س
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {" "}
                    / {item.unit}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToCart(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6533C] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#cf452f] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>أضف للسلة</span>
                </button>
              </div>
            </article>
          ))}

          {products.length === 0 && (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              لا توجد منتجات مطابقة للبحث أو الحي المحدد. جرّب تغيير الحي أو مسح الفلاتر.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
