"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Boxes,
  Building2,
  Database,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import MadinahCatalogBrowser from "@/components/MadinahCatalogBrowser";
import PurchaseOrdersAndDelivery from "@/components/PurchaseOrdersAndDelivery";
import {
  CatalogItem,
  formatSar,
  INITIAL_PURCHASE_ORDERS,
  MADINAH_CATALOG,
  MEERZAD_ROLES,
  MeerzadRole,
  OrderStatus,
  PurchaseOrder,
} from "@/lib/meerzad-data";
import { hasSupabaseEnv } from "@/lib/supabase";

const BRANCH_OPTIONS = [
  { name: "فرع طريق الأمير محمد بن عبدالعزيز", district: "بني حارثة / العوالي" },
  { name: "فرع طريق سلطانة", district: "سلطانة" },
  { name: "فرع طريق الملك عبدالله", district: "طريق الملك عبدالله" },
];

export default function MeerzadDashboardPage() {
  const [activeRole, setActiveRole] = useState<MeerzadRole>("procurement_manager");
  const [selectedBranchIdx, setSelectedBranchIdx] = useState<number>(0);
  const [orders, setOrders] = useState<PurchaseOrder[]>(INITIAL_PURCHASE_ORDERS);
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    MADINAH_CATALOG.forEach((item) => {
      initial[item.id] = item.recommendedQty;
    });
    return initial;
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentRoleMeta = useMemo(
    () => MEERZAD_ROLES.find((r) => r.id === activeRole) ?? MEERZAD_ROLES[0],
    [activeRole]
  );

  const metrics = useMemo(() => {
    const activeOrdersCount = orders.filter((o) => o.status !== "delivered").length;
    const totalSpendSar = orders.reduce((acc, o) => acc + o.totalSar, 0);
    const pendingApprovalCount = orders.filter(
      (o) => o.status === "pending_approval"
    ).length;
    return { activeOrdersCount, totalSpendSar, pendingApprovalCount };
  }, [orders]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleQtyChange = (itemId: string, value: number) => {
    setQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(1, Number.isNaN(value) ? 1 : value),
    }));
  };

  const handleCreateOrderFromItem = (item: CatalogItem) => {
    const qty = quantities[item.id] ?? item.recommendedQty;
    const branch = BRANCH_OPTIONS[selectedBranchIdx] ?? BRANCH_OPTIONS[0];
    const nextSeq = 85 + orders.length;

    const newOrder: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-MDN-2026-0${nextSeq}`,
      branchName: branch.name,
      district: branch.district,
      supplierName: item.supplierName,
      itemsCount: qty,
      totalSar: qty * item.unitPriceSar,
      status: "pending_approval",
      etaLabel: "خلال 12 ساعة — المدينة المنورة",
      createdAtLabel: "الآن",
      aiNote: `توصية ذكية (${item.aiConfidence}%): المخزون المتبقي يكفي لـ ${item.stockDaysLeft} أيام تشغيل فقط.`,
    };

    setOrders((prev) => [newOrder, ...prev]);
    showToast(`تم إنشاء أمر الشراء ${newOrder.poNumber} لفرع ${branch.name}`);
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const etaLabel =
          nextStatus === "dispatched"
            ? "في الطريق — المدينة المنورة"
            : nextStatus === "delivered"
            ? "تم الاستلام"
            : order.etaLabel;
        return { ...order, status: nextStatus, etaLabel };
      })
    );
    showToast("تم تحديث حالة أمر الشراء بنجاح");
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#07090e] text-zinc-100 px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 rounded-2xl border border-emerald-500/40 bg-zinc-900/95 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-300 shadow-2xl">
            {toastMessage}
          </div>
        )}

        <header className="rounded-3xl border border-zinc-800/90 bg-gradient-to-l from-[#101522] via-[#0d111a] to-[#0a0d14] p-5 sm:p-7 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>MEERZAD B2B HoReCa — المدينة المنورة</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                منصة الإمداد والمشتريات الذكية للمقاهي والضيافة
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                إدارة التوصيات الذكية، الجرد، أوامر الشراء، والتوصيل المحلي في أحياء المدينة المنورة ضمن منظومة تشغيلية موحدة.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/smart-order"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>الطلب الذكي / صورة</span>
              </Link>
              <Link
                href="/cart"
                className="rounded-2xl border border-zinc-700 bg-zinc-900/90 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-zinc-500 transition"
              >
                السلة المجمعة
              </Link>
              <Link
                href="/dashboard/orders"
                className="rounded-2xl border border-zinc-700 bg-zinc-900/90 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-zinc-500 transition"
              >
                سجل الطلبات
              </Link>

              <div className="flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs">
                <Building2 className="h-4 w-4 text-amber-400" />
                <select
                  aria-label="اختيار الفرع"
                  value={selectedBranchIdx}
                  onChange={(e) => setSelectedBranchIdx(Number(e.target.value))}
                  className="bg-transparent text-zinc-100 font-medium focus:outline-none cursor-pointer"
                >
                  {BRANCH_OPTIONS.map((branch, idx) => (
                    <option key={branch.name} value={idx} className="bg-zinc-900 text-zinc-100">
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-medium ${
                  hasSupabaseEnv
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                <Database className="h-4 w-4" />
                <span>{hasSupabaseEnv ? "Supabase متصل" : "وضع محلي تجريبي"}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-zinc-800/80">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                الدور التشغيلي النشط: <strong className="text-white">{currentRoleMeta.titleAr}</strong>
              </span>
              <span className="text-xs text-zinc-400 hidden sm:inline">
                {currentRoleMeta.subtitleAr}
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {MEERZAD_ROLES.map((role) => {
                const isActive = role.id === activeRole;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setActiveRole(role.id)}
                    className={`shrink-0 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200 shadow-lg"
                        : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                    }`}
                  >
                    {role.titleAr}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>إجمالي قيمة الأوامر</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-white">
              {formatSar(metrics.totalSpendSar)}
            </div>
            <div className="mt-1 text-xs text-emerald-400">
              تحسين تكلفة الإمداد المحلي في المدينة
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>أوامر قيد التنفيذ والتوصيل</span>
              <Boxes className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-white">
              {metrics.activeOrdersCount}
            </div>
            <div className="mt-1 text-xs text-zinc-400">
              تشمل الشحنات المجدولة والمستلمة جزئياً
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>بانتظار الاعتماد المالي / الإداري</span>
              <Sparkles className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-white">
              {metrics.pendingApprovalCount}
            </div>
            <div className="mt-1 text-xs text-zinc-400">
              جاهزة للمراجعة والاعتماد الفوري
            </div>
          </div>
        </section>

        <MadinahCatalogBrowser />

        <section className="rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-zinc-800/80">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Sparkles className="h-4 w-4" />
                <span>توصيات إعادة الطلب الذكية — موردو المدينة المنورة</span>
              </div>
              <h2 className="mt-1 text-lg sm:text-xl font-bold text-white">
                الأصناف المقترحة للتوريد الفوري
              </h2>
            </div>
            <span className="text-xs text-zinc-400">
              الفرع المحدد:{" "}
              <strong className="text-zinc-200">
                {BRANCH_OPTIONS[selectedBranchIdx]?.name}
              </strong>
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {MADINAH_CATALOG.map((item) => {
              const qty = quantities[item.id] ?? item.recommendedQty;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-zinc-800/85 bg-[#121620] p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-zinc-400">{item.sku}</span>
                      <span className="rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                        دقة التوصية {item.aiConfidence}%
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white leading-snug">
                      {item.nameAr}
                    </h3>

                    <p className="text-xs text-zinc-400">
                      {item.supplierName} • {item.madinahZone}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      <span className="rounded-lg bg-zinc-900 border border-zinc-800 px-2.5 py-1 text-zinc-200 font-semibold">
                        سعر الوحدة: {formatSar(item.unitPriceSar)} ({item.unit})
                      </span>
                      <span className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-amber-300">
                        المخزون يكفي: {item.stockDaysLeft}{" "}
                        {item.stockDaysLeft === 1 ? "يوم" : "أيام"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-800/80">
                    <div className="flex items-center gap-2">
                      <label htmlFor={`qty-${item.id}`} className="text-xs text-zinc-400">
                        الكمية:
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        min={1}
                        value={qty}
                        onChange={(e) => handleQtyChange(item.id, Number(e.target.value))}
                        className="w-20 rounded-xl border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCreateOrderFromItem(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs px-3.5 py-2 transition cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      إضافة أمر شراء ({formatSar(qty * item.unitPriceSar)})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <PurchaseOrdersAndDelivery
          orders={orders}
          activeRole={activeRole}
          onUpdateStatus={handleUpdateOrderStatus}
        />
      </div>
    </main>
  );
}
