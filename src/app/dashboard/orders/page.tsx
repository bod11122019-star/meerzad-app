"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type OrderStatus = "قيد التجهيز" | "في الطريق (سلسلة تبريد)" | "تم التوريد";
type PaymentStatus = "آجل 30 يوم" | "آجل 60 يوم" | "مدفوع";

interface B2BOrder {
  id: string;
  facility: string;
  district: string;
  suppliersCount: number;
  totalSar: number;
  payment: PaymentStatus;
  status: OrderStatus;
  contractType: "عقد إعاشة موسمي" | "توريد أسبوعي" | "طلب فوري";
  dueDate: string;
}

const INITIAL_ORDERS: B2BOrder[] = [
  {
    id: "ORD-849210",
    facility: "مطبخ إعاشة طيبة المركزية",
    district: "المدينة المنورة - طريق ينبع",
    suppliersCount: 3,
    totalSar: 14850,
    payment: "آجل 30 يوم",
    status: "في الطريق (سلسلة تبريد)",
    contractType: "عقد إعاشة موسمي",
    dueDate: "2026-01-20",
  },
  {
    id: "ORD-849188",
    facility: "كوفي نهله (إطلالة جبل أحد)",
    district: "المدينة المنورة",
    suppliersCount: 2,
    totalSar: 3420,
    payment: "مدفوع",
    status: "تم التوريد",
    contractType: "توريد أسبوعي",
    dueDate: "مكتمل",
  },
  {
    id: "ORD-849154",
    facility: "مقهى جلسة غير",
    district: "المدينة المنورة",
    suppliersCount: 2,
    totalSar: 6150,
    payment: "آجل 60 يوم",
    status: "قيد التجهيز",
    contractType: "عقد إعاشة موسمي",
    dueDate: "2026-02-19",
  },
];

export default function OrdersDashboardPage() {
  const [orders, setOrders] = useState<B2BOrder[]>(INITIAL_ORDERS);
  const [filterStatus, setFilterStatus] = useState<string>("الكل");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        filterStatus === "الكل" || o.status === filterStatus;
      const q = search.trim();
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q.toLowerCase()) ||
        o.facility.includes(q) ||
        o.district.includes(q);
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
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const nextIdx = (cycle.indexOf(o.status) + 1) % cycle.length;
        return { ...o, status: cycle[nextIdx] };
      })
    );
  }

  return (
    <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-2xl font-bold">
            لوحة متابعة الطلبات والعقود — ميير زاد
          </h1>
          <p className="text-sm text-neutral-500">
            مراقبة توريدات مطابخ الإعاشة والكافيهات، الفواتير الآجلة، وحالة الشحن.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/smart-order"
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50"
          >
            طلب ذكي جديد
          </Link>
          <Link
            href="/catering/rfq"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
          >
            طلب عرض سعر (RFQ)
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border p-4">
          <p className="text-xs text-neutral-500">إجمالي حجم التوريد</p>
          <p className="mt-1 text-2xl font-bold">
            {totals.totalVolume.toLocaleString()} ر.س
          </p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-xs text-neutral-500">رصيد الذمم الآجلة (Net 30/60)</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {totals.creditExposure.toLocaleString()} ر.س
          </p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-xs text-neutral-500">عدد الطلبات النشطة</p>
          <p className="mt-1 text-2xl font-bold">{totals.count}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            "الكل",
            "قيد التجهيز",
            "في الطريق (سلسلة تبريد)",
            "تم التوريد",
          ].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                filterStatus === st
                  ? "bg-black text-white border-black"
                  : "text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث برقم الطلب أو المنشأة..."
          className="w-full sm:w-64 rounded-lg border px-3 py-1.5 text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-right text-sm">
          <thead className="border-b bg-neutral-50 text-xs text-neutral-600">
            <tr>
              <th className="p-3">الطلب</th>
              <th className="p-3">المنشأة</th>
              <th className="p-3">العقد</th>
              <th className="p-3">السداد</th>
              <th className="p-3">الإجمالي</th>
              <th className="p-3">الحالة</th>
              <th className="p-3">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((order) => (
              <tr key={order.id} className="hover:bg-neutral-50/70">
                <td className="p-3 font-mono text-xs font-semibold">
                  {order.id}
                </td>
                <td className="p-3">
                  <p className="font-medium">{order.facility}</p>
                  <p className="text-xs text-neutral-500">{order.district}</p>
                </td>
                <td className="p-3 text-xs">{order.contractType}</td>
                <td className="p-3 text-xs">
                  <p className="font-medium">{order.payment}</p>
                  <p className="text-neutral-500">استحقاق: {order.dueDate}</p>
                </td>
                <td className="p-3 font-bold">
                  {order.totalSar.toLocaleString()} ر.س
                </td>
                <td className="p-3">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium">
                    {order.status}
                  </span>
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => advanceStatus(order.id)}
                    className="rounded border px-2.5 py-1 text-xs hover:bg-neutral-100"
                  >
                    تحديث الحالة
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
