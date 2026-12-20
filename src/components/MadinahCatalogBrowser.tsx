"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory>("الكل");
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
      const matchesDistrict = item.supportedDistrictIds.includes(selectedDistrict.id);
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
    setToast(`تمت إضافة "${item.name}" للتوريد إلى ${selectedDistrict.name}`);
  }

  return (
    <section dir="rtl" className="space-y-5 rounded-2xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h2 className="text-lg font-bold">
            كتالوج التوريد والبحث المباشر — المدينة المنورة
          </h2>
          <p className="text-xs text-neutral-500">
            نطاق التوصيل الحالي: {selectedDistrict.name} ({selectedDistrict.sector}) · زمن متوقع ~{selectedDistrict.etaMinutes} دقيقة
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/smart-order"
            className="rounded-lg border px-3.5 py-2 text-xs font-medium hover:bg-neutral-50"
          >
            طلب ذكي / صورة فاتورة
          </Link>
          <Link
            href="/cart"
            className="rounded-lg bg-black px-3.5 py-2 text-xs font-medium text-white"
          >
            فتح السلة المجمعة
          </Link>
        </div>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="font-bold underline"
          >
            إغلاق
          </button>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-neutral-600">
            حي / محور التوصيل ({MADINAH_DISTRICTS.length} نطاق)
          </label>
          <select
            value={selectedDistrictId}
            onChange={(e) => setSelectedDistrictId(e.target.value)}
            className="w-full rounded-lg border bg-white px-3 py-2 text-sm text-black"
          >
            {MADINAH_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.sector}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="block text-xs font-medium text-neutral-600">
            بحث سريع بالصنف أو الكود أو المورد
          </label>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: حليب باريستا، MRZ-DRY-02، محمصة طيبة، أرز..."
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                selectedCategory === cat
                  ? "bg-black text-white border-black"
                  : "hover:bg-neutral-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={coldChainOnly}
            onChange={(e) => setColdChainOnly(e.target.checked)}
          />
          سلسلة تبريد فقط
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredItems.map((item) => (
          <article
            key={item.sku}
            className="rounded-xl border p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-neutral-500">{item.sku}</span>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium">
                  {item.stockStatus}
                </span>
              </div>
              <h3 className="text-sm font-bold">{item.name}</h3>
              <p className="text-xs text-neutral-500">
                {item.supplier} · حد أدنى {item.supplierMinOrder.toLocaleString()} ر.س
              </p>
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <div>
                <span className="text-base font-bold">
                  {item.unitPriceSar.toLocaleString()} ر.س
                </span>
                <span className="text-xs text-neutral-500"> / {item.unit}</span>
              </div>
              <button
                type="button"
                onClick={() => addItemToCart(item)}
                className="rounded-lg bg-black px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
              >
                + إضافة للسلة
              </button>
            </div>
          </article>
        ))}

        {filteredItems.length === 0 && (
          <div className="md:col-span-2 rounded-xl border p-8 text-center text-sm text-neutral-500">
            لا توجد أصناف مطابقة للبحث أو الفلتر الحالي.
          </div>
        )}
      </div>
    </section>
  );
}
