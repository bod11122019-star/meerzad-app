"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  loadSmartCartLines,
  saveSmartCartLines,
  SMART_CART_STORAGE_KEY,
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
      facility: facilityName.trim() || "منشأة معتمدة",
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
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SMART_CART_STORAGE_KEY);
    }
  }

  return (
    <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-2xl font-bold">
            السلة المجمعة والفاتورة — ميير زاد
          </h1>
          <p className="text-sm text-neutral-500">
            تجميع تلقائي حسب المورد مع خيار الفاتورة الضريبية الموحدة والدفع B2B.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/orders"
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50"
          >
            لوحة الطلبات
          </Link>
          <Link
            href="/smart-order"
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50"
          >
            إضافة عبر المساعد الذكي
          </Link>
        </div>
      </div>

      {confirmedOrderId && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-bold">تم اعتماد الطلب وحفظه في اللوحة:</span>{" "}
            {confirmedOrderId}
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard/orders"
              className="rounded bg-emerald-700 px-3 py-1 text-xs font-medium text-white"
            >
              عرض في لوحة الطلبات
            </Link>
            <button
              type="button"
              onClick={() => setConfirmedOrderId(null)}
              className="rounded border border-emerald-700 px-3 py-1 text-xs font-medium"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-xs">
            <span className="font-medium text-neutral-600">عرض الفوترة:</span>
            <div className="flex gap-1 rounded-lg border p-1">
              <button
                type="button"
                onClick={() => setInvoiceMode("unified")}
                className={`rounded-md px-3 py-1 font-medium ${
                  invoiceMode === "unified"
                    ? "bg-black text-white"
                    : "text-neutral-600"
                }`}
              >
                فاتورة موحدة
              </button>
              <button
                type="button"
                onClick={() => setInvoiceMode("per_supplier")}
                className={`rounded-md px-3 py-1 font-medium ${
                  invoiceMode === "per_supplier"
                    ? "bg-black text-white"
                    : "text-neutral-600"
                }`}
              >
                حسب كل مورد
              </button>
            </div>
          </div>

          {groupedBySupplier.length === 0 ? (
            <div className="rounded-xl border p-10 text-center text-sm text-neutral-500 space-y-3">
              <p>السلة فارغة حالياً.</p>
              <button
                type="button"
                onClick={handleRestoreDemoCart}
                className="rounded-lg border px-4 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-50"
              >
                استعادة سلة الإعاشة التجريبية
              </button>
            </div>
          ) : (
            groupedBySupplier.map((group) => {
              const meetsMin = group.subtotal >= group.minOrder;
              const groupVat = group.subtotal * VAT_RATE;
              return (
                <section
                  key={group.supplier}
                  className="rounded-xl border p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                    <div>
                      <h2 className="text-base font-bold">{group.supplier}</h2>
                      <p className="text-xs text-neutral-500">
                        الحد الأدنى للمورد: {group.minOrder.toLocaleString()} ر.س
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        meetsMin
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {meetsMin ? "مستوفٍ للحد الأدنى" : "أقل من الحد الأدنى"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {group.items.map((line) => (
                      <div
                        key={line.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                      >
                        <div>
                          <p className="text-sm font-medium">{line.name}</p>
                          <p className="text-xs text-neutral-500">
                            {line.unitPrice} ر.س / {line.unit}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => changeQty(line.id, -1)}
                            className="h-7 w-7 rounded border text-sm"
                          >
                            -
                          </button>
                          <span className="min-w-8 text-center text-sm font-semibold">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQty(line.id, 1)}
                            className="h-7 w-7 rounded border text-sm"
                          >
                            +
                          </button>
                          <span className="min-w-20 text-left text-sm font-bold">
                            {(line.unitPrice * line.qty).toLocaleString()} ر.س
                          </span>
                          <button
                            type="button"
                            onClick={() => removeLine(line.id)}
                            className="px-2 text-xs text-red-600"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-neutral-600">
                    <span>المجموع الفرعي: {group.subtotal.toLocaleString()} ر.س</span>
                    {invoiceMode === "per_supplier" && (
                      <span>
                        إجمالي المورد شامل الضريبة:{" "}
                        {(group.subtotal + groupVat).toLocaleString()} ر.س
                      </span>
                    )}
                  </div>
                </section>
              );
            })
          )}
        </div>

        <aside className="rounded-xl border p-5 space-y-4 h-fit">
          <h2 className="text-lg font-bold">ملخص الفاتورة</h2>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              اسم المنشأة / المطبخ
            </label>
            <input
              type="text"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">الإجمالي قبل الضريبة</span>
              <span className="font-medium">
                {subtotalAll.toLocaleString()} ر.س
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">ضريبة القيمة المضافة (15%)</span>
              <span className="font-medium">
                {vatAmount.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}{" "}
                ر.س
              </span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <span>الإجمالي المستحق</span>
              <span>
                {totalWithVat.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}{" "}
                ر.س
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-neutral-600">
              طريقة السداد (B2B)
            </label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(
                  e.target.value as "transfer" | "net30" | "net60"
                )
              }
              className="w-full rounded-lg border px-3 py-2 text-sm bg-white"
            >
              <option value="net30">دفع آجل 30 يوم (عقود إعاشة)</option>
              <option value="net60">دفع آجل 60 يوم (منشآت معتمدة)</option>
              <option value="transfer">تحويل بنكي فوري</option>
            </select>
          </div>

          {hasUnmetMinimums && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
              تنبيه: يوجد مورد واحد أو أكثر لم يبلغ الحد الأدنى للطلب بعد.
            </p>
          )}

          <button
            type="button"
            disabled={lines.length === 0}
            onClick={handleConfirmOrder}
            className="w-full rounded-lg bg-black py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            اعتماد الطلب وإصدار الفاتورة
          </button>
        </aside>
      </div>
    </main>
  );
}
