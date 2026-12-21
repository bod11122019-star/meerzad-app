"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  FileSpreadsheet,
  PackageCheck,
  RefreshCw,
  Search,
  Sparkles,
  Truck,
  Wallet,
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import {
  loadOrders,
  saveOrders,
  type B2BOrder,
  type OrderStatus,
} from "@/lib/orders-storage";

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  "قيد التجهيز": {
    label: "قيد التجهيز",
    classes: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    icon: Clock,
  },
  "في الطريق (سلسلة تبريد)": {
    label: "في الطريق (سلسلة تبريد)",
    classes: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
    icon: Truck,
  },
  "تم التوريد": {
    label: "تم التوريد",
    classes: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
    icon: PackageCheck,
  },
};

export default function OrdersDashboardPage() {
  const [orders, setOrders] = useState<B2BOrder[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("الكل");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setOrders(loadOrders());
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        filterStatus === "الكل" || o.status === filterStatus;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.facility.toLowerCase().includes(q) ||
        o.district.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, filterStatus, search]);

  const totals = useMemo(() => {
    const totalVolume = orders.reduce((s, o) => s + o.totalSar, 0);
    const creditExposure = orders
      .filter((o) => o.payment !== "مدفوع")
      .reduce((s, o) => s + o.totalSar, 0);
    return { totalVolume, creditExposure, count: orders.length };
  }, [orders]);

  function advanceStatus(id: string) {
    const cycle: OrderStatus[] = [
      "قيد التجهيز",
      "في الطريق (سلسلة تبريد)",
      "تم التوريد",
    ];
    setOrders((prev) => {
      const next = prev.map((o) => {
        if (o.id !== id) return o;
        const currentIdx = cycle.indexOf(o.status);
        const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % cycle.length;
        return { ...o, status: cycle[nextIdx] };
      });
      saveOrders(next);
      return next;
    });
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <StorefrontHeader searchValue={search} onSearchChange={setSearch} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
        {/* ترويسة الصفحة */}
        <section className="rounded-3xl border border-slate-200 bg-gradient-to-l from-[#13294B] via-[#1B3A6B] to-[#E6533C] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Wallet className="h-3.5 w-3.5 text-[#FFD1C7]" />
                <span>إدارة العقود والذمم — المدينة المنورة</span>
              </div>
              <h1 className="text-2xl font-black sm:text-3xl">
                لوحة متابعة الطلبات والعقود — ميير زاد
              </h1>
              <p className="text-sm text-slate-100/90">
                مراقبة توريدات مطابخ الإعاشة والكافيهات، الفواتير الآجلة، وحالة
                الشحن المبرد.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/smart-order"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#13294B] transition hover:bg-slate-100"
              >
                <Sparkles className="h-4 w-4 text-[#E6533C]" />
                <span>طلب ذكي جديد</span>
              </Link>
              <Link
                href="/catering/rfq"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E6533C] px-4 py-2.5 text-sm font-extrabold text-white ring-1 ring-white/30 transition hover:bg-[#cf452f]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>طلب عرض سعر (RFQ)</span>
              </Link>
            </div>
          </div>
        </section>

        {/* بطاقات المؤشرات */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-slate-500">إجمالي حجم التوريد</p>
            <p className="mt-1.5 text-2xl font-black text-[#13294B]">
              {totals.totalVolume.toLocaleString()} ر.س
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-slate-500">
              رصيد الذمم الآجلة (Net 30/60)
            </p>
            <p className="mt-1.5 text-2xl font-black text-[#E6533C]">
              {totals.creditExposure.toLocaleString()} ر.س
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-slate-500">عدد الطلبات النشطة</p>
            <p className="mt-1.5 text-2xl font-black text-[#13294B]">
              {totals.count}
            </p>
          </div>
        </section>

        {/* شريط الفلترة والبحث */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {[
              "الكل",
              "قيد التجهيز",
              "في الطريق (سلسلة تبريد)",
              "تم التوريد",
            ].map((st) => {
              const active = filterStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#E6533C] text-white shadow-sm"
                      : "border border-slate-200 bg-[#F7F8FA] text-slate-700 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث برقم الطلب أو المنشأة..."
              className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] py-2 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E6533C] focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* جدول الطلبات */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-slate-200 bg-[#F7F8FA] text-xs font-bold text-[#13294B]">
                <tr>
                  <th className="px-4 py-3.5">الطلب</th>
                  <th className="px-4 py-3.5">المنشأة</th>
                  <th className="px-4 py-3.5">العقد</th>
                  <th className="px-4 py-3.5">السداد</th>
                  <th className="px-4 py-3.5">الإجمالي</th>
                  <th className="px-4 py-3.5">الحالة</th>
                  <th className="px-4 py-3.5">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-slate-500"
                    >
                      لا توجد طلبات مطابقة للفلتر أو البحث الحالي.
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => {
                    const badge = STATUS_BADGE[order.status] ?? {
                      label: order.status,
                      classes:
                        "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
                      icon: Clock,
                    };
                    const StatusIcon = badge.icon;

                    return (
                      <tr
                        key={order.id}
                        className="transition hover:bg-[#F7F8FA]/80"
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#13294B]">
                          {order.id}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-slate-900">
                            {order.facility}
                          </p>
                          <p className="text-xs text-slate-500">
                            {order.district}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                          {order.contractType}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-bold text-slate-800">
                            {order.payment}
                          </p>
                          <p className="text-slate-500">
                            استحقاق: {order.dueDate}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-black text-[#13294B]">
                          {order.totalSar.toLocaleString()} ر.س
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${badge.classes}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{badge.label}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => advanceStatus(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#13294B] transition hover:border-[#E6533C] hover:bg-[#FFF1EE] hover:text-[#E6533C] cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>تحديث الحالة</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
