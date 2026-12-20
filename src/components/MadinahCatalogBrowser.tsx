"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Search,
  ShoppingBag,
  Snowflake,
  Sparkles,
  X,
} from "lucide-react";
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

export default function MadinahCatalogBrowser() {
  const [selectedDistrictId, setSelectedDistrictId] = useState("uhud");
  const [selectedCategory, setSelectedCategory] =
    useState<CatalogCategory>("الكل");
  const [query, setQuery] = useState("");
  const [coldChainOnly, setColdChainOnly] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedDistrict = useMemo(
    () =>
      MADINAH_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      MADINAH_DISTRICTS[0],
    [selectedDistrictId]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEERZAD_CATALOG.filter((item) => {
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
        item.supplier.toLowerCase().includes(q);
      return matchesDistrict && matchesCategory && matchesCold && matchesQuery;
    });
  }, [selectedDistrict.id, selectedCategory, coldChainOnly, query]);

  function addItemToCart(item: CatalogItem) {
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
    setToast(
      `تمت إضافة "${item.name}" للتوريد إلى ${selectedDistrict.name}`
    );
  }

  return (
    <section
      dir="rtl"
      className="space-y-6 rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5 sm:p-6 text-zinc-100 shadow-2xl"
    >
      {/* شريط علوي ترويجي لتغطية المدينة المنورة */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/20 bg-gradient-to-l from-amber-500/10 via-zinc-900/80 to-emerald-500/10 px-4 py-2.5 text-xs">
        <span className="font-semibold text-amber-300">
          تغطية شاملة لأحياء ومحاور المدينة المنورة · فواتير ضريبية وسلسلة تبريد معتمدة
        </span>
        <span className="text-zinc-300">
          نطاق التوصيل: <strong className="text-white">{selectedDistrict.name}</strong> (~{selectedDistrict.etaMinutes} دقيقة)
        </span>
      </div>

      {/* العنوان والأزرار السريعة */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>سوق الجملة والتوريد المباشر — MEERZAD B2B</span>
          </div>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-white">
            كتالوج التوريد والبحث المباشر — المدينة المنورة
          </h2>
          <p className="text-xs text-zinc-400">
            {selectedDistrict.sector} ·{" "}
            {selectedDistrict.coldChainAvailable
              ? "يدعم التوصيل المبرد"
              : "توصيل جاف"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/smart-order"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-zinc-500 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>طلب ذكي / صورة فاتورة</span>
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>فتح السلة المجمعة</span>
          </Link>
        </div>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="inline-flex items-center gap-1 text-emerald-300 hover:text-white cursor-pointer"
          >
            <span>إغلاق</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* شريط اختيار الحي والبحث */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            <span>حي / محور التوصيل ({MADINAH_DISTRICTS.length} نطاق)</span>
          </label>
          <select
            value={selectedDistrictId}
            onChange={(e) => setSelectedDistrictId(e.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none cursor-pointer"
          >
            {MADINAH_DISTRICTS.map((d) => (
              <option
                key={d.id}
                value={d.id}
                className="bg-zinc-950 text-zinc-100"
              >
                {d.name} — {d.sector}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Search className="h-3.5 w-3.5 text-emerald-400" />
            <span>بحث سريع بالصنف أو الكود أو المورد</span>
          </label>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: حليب باريستا، MRZ-DRY-02، محمصة طيبة، أرز..."
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none"
          />
        </div>
      </div>

      {/* الفئات وفلتر سلسلة التبريد */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-200"
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:border-zinc-700">
          <input
            type="checkbox"
            checked={coldChainOnly}
            onChange={(e) => setColdChainOnly(e.target.checked)}
            className="accent-emerald-500"
          />
          <Snowflake className="h-3.5 w-3.5 text-sky-400" />
          <span>سلسلة تبريد فقط</span>
        </label>
      </div>

      {/* بطاقات الأصناف */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredItems.map((item) => (
          <article
            key={item.sku}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800/85 bg-[#121620] p-4 sm:p-5 transition hover:border-zinc-700"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-zinc-400">{item.sku}</span>
                <div className="flex items-center gap-1.5">
                  {item.coldChain && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-medium text-sky-300">
                      <Snowflake className="h-3 w-3" />
                      مبرد
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-semibold ${
                      item.stockStatus === "متوفر للتوريد"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                    }`}
                  >
                    {item.stockStatus}
                  </span>
                </div>
              </div>

              <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                {item.name}
              </h3>

              <p className="text-xs text-zinc-400">
                {item.supplier} · حد أدنى{" "}
                <span className="text-zinc-200 font-medium">
                  {item.supplierMinOrder.toLocaleString()} ر.س
                </span>
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-zinc-800/80 pt-3.5">
              <div>
                <span className="text-base sm:text-lg font-extrabold text-white">
                  {item.unitPriceSar.toLocaleString()} ر.س
                </span>
                <span className="text-xs text-zinc-400"> / {item.unit}</span>
              </div>
              <button
                type="button"
                onClick={() => addItemToCart(item)}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer"
              >
                + إضافة للسلة
              </button>
            </div>
          </article>
        ))}

        {filteredItems.length === 0 && (
          <div className="md:col-span-2 rounded-2xl border border-zinc-800 bg-[#121620] p-10 text-center text-sm text-zinc-400">
            لا توجد أصناف مطابقة للبحث أو الفلتر الحالي.
          </div>
        )}
      </div>
    </section>
  );
}
