"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Minus,
  Plus,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  clearSmartCartLines,
  loadSmartCartLines,
  saveSmartCartLines,
  type StoredCartLine,
} from "@/lib/smart-order-cart";
import { appendOrder, type PaymentStatus } from "@/lib/orders-storage";

type CartLine = StoredCartLine;

const INITIAL_CART: CartLine[] = [
  {
    id: "line-1",
    supplier: "مؤسسة الأفق للتوريد",
    supplierMinOrder: 1000,
    name: "أرز مزة بسمتي (40 كجم)",
    unit: "شوال",
    unitPrice: 215,
    qty: 6,
  },
  {
    id: "line-2",
    supplier: "مبردات المدينة للإعاشة",
    supplierMinOrder: 1200,
    name: "دجاج مجمد 1000 جم (كرتون 10 حبات)",
    unit: "كرتون",
    unitPrice: 145,
    qty: 10,
  },
  {
    id: "line-3",
    supplier: "تغليف طيبة للجملة",
    supplierMinOrder: 500,
    name: "علب إعاشة حرارية مقسمة (500 قطعة)",
    unit: "كرتون",
    unitPrice: 190,
    qty: 3,
  },
];

const VAT_RATE = 0.15;

export default function UnifiedCartPage() {
  const [lines, setLines] = useState<CartLine[]>(INITIAL_CART);
  const [hydrated, setHydrated] = useState(false);
  const [facilityName, setFacilityName] = useState("كوفي نهله");
  const [invoiceMode, setInvoiceMode] = useState<"unified" | "per_supplier">(
    "unified"
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "transfer" | "net30" | "net60"
  >("net30");
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadSmartCartLines();
    if (saved) {
      setLines(saved);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSmartCartLines(lines);
  }, [lines, hydrated]);

  const groupedBySupplier = useMemo(() => {
    const map = new Map<
      string,
      { supplier: string; minOrder: number; items: CartLine[]; subtotal: number }
    >();

    for (const line of lines) {
      const existing = map.get(line.supplier);
      const lineTotal = line.unitPrice * line.qty;
      if (existing) {
        existing.items.push(line);
        existing.subtotal += lineTotal;
      } else {
        map.set(line.supplier, {
          supplier: line.supplier,
          minOrder: line.supplierMinOrder,
          items: [line],
          subtotal: lineTotal,
        });
      }
    }
    return Array.from(map.values());
  }, [lines]);

  const subtotalAll = useMemo(
    () => lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
    [lines]
  );

  const vatAmount = subtotalAll * VAT_RATE;
  const totalWithVat = subtotalAll + vatAmount;

  const hasUnmetMinimums = groupedBySupplier.some(
    (g) => g.subtotal < g.minOrder
  );

  function changeQty(id: string, delta: number) {
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, qty: Math.max(1, l.qty + delta) } : l
      )
    );
  }

  function removeLine(id: string) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  function handleRestoreDemoCart() {
    setLines(INITIAL_CART);
    saveSmartCartLines(INITIAL_CART);
  }

  function handleConfirmOrder() {
    const id = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentLabel: PaymentStatus =
      paymentMethod === "net30"
        ? "آجل 30 يوم"
        : paymentMethod === "net60"
          ? "آجل 60 يوم"
          : "مدفوع";

    const dueDate =
      paymentMethod === "net30"
        ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
        : paymentMethod === "net60"
          ? new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10)
          : "مكتمل";

    appendOrder({
      id,
      facility: facilityName.trim() || "كوفي نهله",
      district: "المدينة المنورة",
      suppliersCount: groupedBySupplier.length,
      totalSar: Math.round(totalWithVat),
      payment: paymentLabel,
      status: "قيد التجهيز",
      contractType: paymentMethod === "transfer" ? "طلب فوري" : "عقد إعاشة موسمي",
      dueDate,
    });

    setConfirmedOrderId(id);
    setLines([]);
    clearSmartCartLines();
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#07090e] text-zinc-100 px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-zinc-800/90 bg-gradient-to-l from-[#101522] via-[#0d111a] to-[#0a0d14] p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>سلة التوريد المجمعة — MEERZAD B2B</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                السلة المجمعة والفاتورة — ميير زاد
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400">
                تجميع تلقائي حسب المورد مع خيار الفاتورة الضريبية الموحدة والدفع B2B في المدينة المنورة.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-zinc-500 transition"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>الكتالوج</span>
              </Link>
              <Link
                href="/smart-order"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>المساعد الذكي</span>
              </Link>
              <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-zinc-500 transition"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>لوحة الطلبات</span>
              </Link>
            </div>
          </div>
        </header>

        {confirmedOrderId && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>
                <strong className="font-bold">تم اعتماد الطلب وحفظه في اللوحة:</strong>{" "}
                {confirmedOrderId}
              </span>
            </div>
            <div className="flex gap-2">
              <Link
                href="/dashboard/orders"
                className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition"
              >
                عرض في لوحة الطلبات
              </Link>
              <button
                type="button"
                onClick={() => setConfirmedOrderId(null)}
                className="rounded-xl border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/15 transition cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/90 bg-[#0d1017] px-4 py-3 text-xs">
              <span className="font-medium text-zinc-400">عرض الفوترة:</span>
              <div className="flex gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                <button
                  type="button"
                  onClick={() => setInvoiceMode("unified")}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                    invoiceMode === "unified"
                      ? "bg-emerald-500 text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  فاتورة موحدة
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceMode("per_supplier")}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                    invoiceMode === "per_supplier"
                      ? "bg-emerald-500 text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  حسب كل مورد
                </button>
              </div>
            </div>

            {groupedBySupplier.length === 0 ? (
              <div className="rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-10 text-center text-sm text-zinc-400 space-y-4">
                <p>السلة فارغة حالياً.</p>
                <button
                  type="button"
                  onClick={handleRestoreDemoCart}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-100 hover:border-zinc-500 transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>استعادة سلة الإعاشة التجريبية</span>
                </button>
              </div>
            ) : (
              groupedBySupplier.map((group) => {
                const meetsMin = group.subtotal >= group.minOrder;
                const groupVat = group.subtotal * VAT_RATE;
                return (
                  <section
                    key={group.supplier}
                    className="rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5 space-y-4 shadow-xl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          {group.supplier}
                        </h2>
                        <p className="text-xs text-zinc-400">
                          الحد الأدنى للمورد:{" "}
                          <span className="text-zinc-200 font-medium">
                            {group.minOrder.toLocaleString()} ر.س
                          </span>
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          meetsMin
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {meetsMin ? "مستوفٍ للحد الأدنى" : "أقل من الحد الأدنى"}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {group.items.map((line) => (
                        <div
                          key={line.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/85 bg-[#121620] p-3.5"
                        >
                          <div className="space-y-0.5">
                            <p className="text-sm font-bold text-white">
                              {line.name}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {line.unitPrice.toLocaleString()} ر.س / {line.unit}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="تقليل الكمية"
                              onClick={() => changeQty(line.id, -1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500 transition cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-sm font-bold text-white">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="زيادة الكمية"
                              onClick={() => changeQty(line.id, 1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500 transition cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-24 text-left text-sm font-extrabold text-emerald-300">
                              {(line.unitPrice * line.qty).toLocaleString()} ر.س
                            </span>
                            <button
                              type="button"
                              aria-label="حذف الصنف"
                              onClick={() => removeLine(line.id)}
                              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                      <span>
                        المجموع الفرعي:{" "}
                        <strong className="text-zinc-100">
                          {group.subtotal.toLocaleString()} ر.س
                        </strong>
                      </span>
                      {invoiceMode === "per_supplier" && (
                        <span>
                          إجمالي المورد شامل الضريبة:{" "}
                          <strong className="text-emerald-300">
                            {(group.subtotal + groupVat).toLocaleString()} ر.س
                          </strong>
                        </span>
                      )}
                    </div>
                  </section>
                );
              })
            )}
          </div>

          <aside className="h-fit rounded-3xl border border-zinc-800/90 bg-[#0d1017] p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3.5">
              <Receipt className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">ملخص الفاتورة</h2>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Building2 className="h-3.5 w-3.5 text-amber-400" />
                <span>اسم المنشأة / المطبخ</span>
              </label>
              <input
                type="text"
                value={facilityName}
                onChange={(e) => setFacilityName(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="space-y-2.5 rounded-2xl border border-zinc-800/80 bg-[#121620] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">الإجمالي قبل الضريبة</span>
                <span className="font-semibold text-zinc-100">
                  {subtotalAll.toLocaleString()} ر.س
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">ضريبة القيمة المضافة (15%)</span>
                <span className="font-semibold text-zinc-100">
                  {vatAmount.toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })}{" "}
                  ر.س
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-2.5 text-base font-extrabold text-white">
                <span>الإجمالي المستحق</span>
                <span className="text-emerald-400">
                  {totalWithVat.toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })}{" "}
                  ر.س
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-400">
                طريقة السداد (B2B)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as "transfer" | "net30" | "net60"
                  )
                }
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none cursor-pointer"
              >
                <option value="net30" className="bg-zinc-950 text-zinc-100">
                  دفع آجل 30 يوم (عقود إعاشة)
                </option>
                <option value="net60" className="bg-zinc-950 text-zinc-100">
                  دفع آجل 60 يوم (منشآت معتمدة)
                </option>
                <option value="transfer" className="bg-zinc-950 text-zinc-100">
                  تحويل بنكي فوري
                </option>
              </select>
            </div>

            {hasUnmetMinimums && (
              <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                تنبيه: يوجد مورد واحد أو أكثر لم يبلغ الحد الأدنى للطلب بعد.
              </p>
            )}

            <button
              type="button"
              disabled={lines.length === 0}
              onClick={handleConfirmOrder}
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 transition cursor-pointer"
            >
              اعتماد الطلب وإصدار الفاتورة
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
