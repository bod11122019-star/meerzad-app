"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  ClipboardList,
  FileText,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import { MADINAH_DISTRICTS } from "@/data/madinah-districts";
import { MEERZAD_CATALOG } from "@/data/meerzad-catalog";
import { MEERZAD_ROLES, type MeerzadRole } from "@/lib/meerzad-data";
import {
  loadSmartCartLines,
  saveSmartCartLines,
} from "@/lib/smart-order-cart";

export default function MeerzadHomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("uhud");
  const [activeRole, setActiveRole] =
    useState<MeerzadRole>("procurement_manager");
  const [notice, setNotice] = useState<string | null>(null);

  const selectedDistrict = useMemo(
    () =>
      MADINAH_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      MADINAH_DISTRICTS[0],
    [selectedDistrictId]
  );

  const selectedRoleLabel = useMemo(
    () => MEERZAD_ROLES.find((r) => r.id === activeRole)?.titleAr ?? "مدير المشتريات",
    [activeRole]
  );

  const quickProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = MEERZAD_CATALOG.filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
    return filtered.slice(0, 6);
  }, [searchQuery]);

  function handleQuickAdd(sku: string) {
    const item = MEERZAD_CATALOG.find((c) => c.sku === sku);
    if (!item) return;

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
    setNotice(`تمت إضافة "${item.name}" إلى السلة المجمعة.`);
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <StorefrontHeader
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        districtLabel={selectedDistrict.name}
      />

      {/* شريط تحكم علوي في خانة واحدة (الدور + الحي + حالة المنشأة) */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-1.5 font-bold text-[#13294B]">
              <Building2 className="h-3.5 w-3.5 text-[#E6533C]" />
              <span>الدور:</span>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as MeerzadRole)}
                className="rounded-lg border border-slate-300 bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-[#E6533C] focus:bg-white focus:outline-none cursor-pointer"
              >
                {MEERZAD_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.titleAr}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-1.5 font-bold text-[#13294B]">
              <MapPin className="h-3.5 w-3.5 text-[#E6533C]" />
              <span>الحي:</span>
              <select
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
                className="rounded-lg border border-slate-300 bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-[#E6533C] focus:bg-white focus:outline-none cursor-pointer"
              >
                {MADINAH_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (~{d.etaMinutes} د)
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <span className="rounded-full bg-[#FFF1EE] px-3 py-1 font-bold text-[#E6533C]">
              كوفي نهله · {selectedRoleLabel}
            </span>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        {/* بانر رئيسي مرتب مع بحث مباشر */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-l from-[#13294B] via-[#1C3D6E] to-[#E6533C] px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
          <div className="mx-auto max-w-3xl space-y-4 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold backdrop-blur-sm">
              <ShieldCheck className="h-4 w-4 text-[#FFD1C7]" />
              <span>MEERZAD B2B — توريد الضيافة والمقاهي في المدينة المنورة</span>
            </div>

            <h1 className="text-2xl font-black leading-tight sm:text-4xl">
              مصمّم لتلبية احتياجات المقاهي والمطابخ الاحترافية
            </h1>

            <p className="text-sm text-slate-100/90">
              أسعار جملة، تجميع تلقائي حسب المورد، فواتير ضريبية (VAT 15%)،
              وسلسلة تبريد معتمدة إلى {selectedDistrict.name}.
            </p>

            <div className="mx-auto flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 text-slate-900 shadow-lg sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن البن، الحليب، التغليف، أو الكود..."
                  className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <Link
                href={
                  searchQuery.trim()
                    ? `/products?q=${encodeURIComponent(searchQuery.trim())}`
                    : "/products"
                }
                className="inline-flex items-center justify-center rounded-xl bg-[#E6533C] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#cf452f]"
              >
                بحث
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Link
                href="/smart-order"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FFD1C7]" />
                <span>الطلب الذكي / صورة فاتورة</span>
              </Link>
              <Link
                href="/catering/rfq"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <FileText className="h-3.5 w-3.5 text-[#FFD1C7]" />
                <span>طلب عرض سعر (RFQ)</span>
              </Link>
              <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <ClipboardList className="h-3.5 w-3.5 text-[#FFD1C7]" />
                <span>لوحة الطلبات والعقود</span>
              </Link>
            </div>
          </div>
        </section>

        {notice && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
            <span>{notice}</span>
            <div className="flex items-center gap-3">
              <Link
                href="/cart"
                className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white"
              >
                فتح السلة
              </Link>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        {/* مؤشرات سريعة */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>الأصناف المعتمدة</span>
              <Layers className="h-4 w-4 text-[#E6533C]" />
            </div>
            <p className="mt-2 text-2xl font-black text-[#13294B]">
              {MEERZAD_CATALOG.length} صنف
            </p>
            <p className="mt-1 text-xs text-slate-500">
              بن، حليب، تغليف، وإعاشة مبردة
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>التوصيل المجدول</span>
              <Truck className="h-4 w-4 text-[#0F766E]" />
            </div>
            <p className="mt-2 text-2xl font-black text-[#13294B]">
              ~{selectedDistrict.etaMinutes} دقيقة
            </p>
            <p className="mt-1 text-xs text-slate-500">
              إلى {selectedDistrict.name}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>الفوترة والسداد</span>
              <ShoppingBag className="h-4 w-4 text-[#E6533C]" />
            </div>
            <p className="mt-2 text-2xl font-black text-[#13294B]">
              Net 30 / 60
            </p>
            <p className="mt-1 text-xs text-slate-500">
              فاتورة ضريبية موحدة (VAT 15%)
            </p>
          </div>
        </section>

        {/* مختارات سريعة من الكتالوج */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-[#13294B]">
                أصناف التوريد الأكثر طلباً
              </h2>
              <p className="text-xs text-slate-500">
                أضف مباشرة إلى السلة المجمعة أو افتح الكتالوج الكامل.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#E6533C] hover:underline"
            >
              <span>عرض جميع المنتجات</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickProducts.map((item) => (
              <article
                key={item.sku}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#E6533C]/50"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#E6533C]">
                      {item.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                      {item.stockStatus}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#13294B]">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {item.supplier} · حد أدنى{" "}
                    {item.supplierMinOrder.toLocaleString()} ر.س
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <span className="text-base font-black text-[#13294B]">
                    {item.unitPriceSar.toLocaleString()} ر.س / {item.unit}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(item.sku)}
                    className="rounded-xl bg-[#E6533C] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#cf452f] cursor-pointer"
                  >
                    أضف للسلة
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
