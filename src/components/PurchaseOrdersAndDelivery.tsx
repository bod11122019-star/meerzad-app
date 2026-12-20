"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  RotateCcw,
  Send,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  formatSar,
  MeerzadRole,
  OrderStatus,
  PurchaseOrder,
} from "@/lib/meerzad-data";

interface PurchaseOrdersAndDeliveryProps {
  orders: PurchaseOrder[];
  activeRole: MeerzadRole;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

const STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  draft: {
    label: "مسودة",
    badgeClass: "bg-zinc-800/90 text-zinc-300 border-zinc-700",
    icon: Clock,
  },
  pending_approval: {
    label: "بانتظار الاعتماد",
    badgeClass: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    icon: Clock,
  },
  approved: {
    label: "معتمد",
    badgeClass: "bg-sky-500/10 text-sky-300 border-sky-500/30",
    icon: CheckCircle2,
  },
  dispatched: {
    label: "قيد التوصيل",
    badgeClass: "bg-violet-500/10 text-violet-300 border-violet-500/30",
    icon: Truck,
  },
  delivered: {
    label: "تم الاستلام",
    badgeClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    icon: PackageCheck,
  },
};

export default function PurchaseOrdersAndDelivery({
  orders,
  activeRole,
  onUpdateStatus,
}: PurchaseOrdersAndDeliveryProps) {
  const canApprove =
    activeRole === "owner" ||
    activeRole === "procurement_manager" ||
    activeRole === "finance_lead";

  const canDispatch =
    activeRole === "supplier_rep" ||
    activeRole === "warehouse_lead" ||
    activeRole === "procurement_manager";

  const canReceive =
    activeRole === "branch_manager" ||
    activeRole === "warehouse_lead" ||
    activeRole === "barista_lead" ||
    activeRole === "owner";

  return (
    <section
      dir="rtl"
      className="rounded-3xl border border-zinc-800/90 bg-[#0d1017]/95 p-5 sm:p-6 shadow-2xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
            <Truck className="h-4 w-4" />
            <span>متابعة أوامر الشراء والتوصيل — المدينة المنورة</span>
          </div>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-zinc-100">
            سجل أوامر الشراء وحالة الإمداد
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900/90 border border-zinc-800 px-3 py-1.5 rounded-full self-start sm:self-auto">
          <span>إجمالي الأوامر:</span>
          <span className="font-bold text-zinc-100">{orders.length}</span>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800/80 bg-[#121620] p-10 text-center text-sm text-zinc-400">
            لا توجد أوامر شراء مسجلة حالياً. يمكنك إضافة أمر من الكتالوج أو عبر المساعد الذكي.
          </div>
        ) : (
          orders.map((order) => {
            const meta = STATUS_META[order.status];
            const StatusIcon = meta.icon;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-800/80 bg-[#121620] p-4 sm:p-5 transition hover:border-zinc-700/90"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs sm:text-sm font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-lg">
                        {order.poNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {meta.label}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {order.createdAtLabel}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-zinc-100">
                      {order.branchName}{" "}
                      <span className="text-zinc-400 font-normal text-sm">
                        — {order.supplierName}
                      </span>
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                        {order.district}
                      </span>
                      <span>عدد البنود: {order.itemsCount}</span>
                      <span className="text-zinc-300 font-medium">
                        الوصول المتوقع: {order.etaLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-800/80">
                    <div className="text-xs text-zinc-400">قيمة الأمر</div>
                    <div className="text-lg font-extrabold text-zinc-100">
                      {formatSar(order.totalSar)}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-zinc-950/70 border border-zinc-800/70 px-3 py-2.5 text-xs text-zinc-300">
                  <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{order.aiNote}</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  {order.status === "pending_approval" && canApprove && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(order.id, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs px-3.5 py-2 transition cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      اعتماد أمر الشراء
                    </button>
                  )}

                  {order.status === "approved" && canApprove && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(order.id, "pending_approval")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:border-zinc-500 text-zinc-200 font-semibold text-xs px-3 py-2 transition cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      إعادة للمراجعة
                    </button>
                  )}

                  {order.status === "approved" && canDispatch && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(order.id, "dispatched")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-semibold text-xs px-3.5 py-2 transition cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      إرسال الشحنة للتوصيل
                    </button>
                  )}

                  {order.status === "dispatched" && canReceive && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(order.id, "delivered")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-xs px-3.5 py-2 transition cursor-pointer"
                    >
                      <PackageCheck className="h-4 w-4" />
                      تأكيد استلام الدفعة
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
