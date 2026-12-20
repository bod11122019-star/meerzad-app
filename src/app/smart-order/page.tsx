"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SmartOrderResponse } from "@/types/smart-order";
import {
  mapSmartItemsToCartLines,
  saveSmartCartLines,
} from "@/lib/smart-order-cart";

type OrderItem = SmartOrderResponse["items"][number];

export default function SmartOrderPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"text" | "catering">("text");
  const [prompt, setPrompt] = useState("");
  const [mealsCount, setMealsCount] = useState<string>("500");
  const [mealType, setMealType] = useState("أرز ودجاج");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SmartOrderResponse | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload =
        mode === "catering"
          ? {
              mealsCount: Number(mealsCount) || 0,
              mealType,
              prompt,
            }
          : { prompt };

      const res = await fetch("/api/smart-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "تعذر تجهيز الطلب.");
        return;
      }

      const typed = data as SmartOrderResponse;
      setResult(typed);
      setItems(typed.items ?? []);
    } catch {
      setError("حدث خطأ في الاتصال بالخادم.");
    } finally {
      setLoading(false);
    }
  }

  function updateQty(index: number, delta: number) {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleMoveToCart() {
    if (items.length === 0) return;
    const mapped = mapSmartItemsToCartLines(items);
    saveSmartCartLines(mapped);
    router.push("/cart");
  }

  return (
    <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">المساعد الذكي للطلبات — ميير زاد</h1>
          <p className="text-sm text-neutral-500">
            حوّل لستة الواتساب أو عدد وجبات الإعاشة إلى سلة توريد جاهزة.
          </p>
        </div>

        <div className="flex gap-2 rounded-lg border p-1">
          <button
            type="button"
            onClick={() => setMode("text")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              mode === "text" ? "bg-black text-white" : "text-neutral-600"
            }`}
          >
            نص / واتساب
          </button>
          <button
            type="button"
            onClick={() => setMode("catering")}
            className={`rounded-md px-3 py-1.5 text-sm ${
              mode === "catering" ? "bg-black text-white" : "text-neutral-600"
            }`}
          >
            حاسبة الإعاشة
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-xl border p-5"
        >
          {mode === "catering" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  عدد الوجبات
                </label>
                <input
                  type="number"
                  min={1}
                  value={mealsCount}
                  onChange={(e) => setMealsCount(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  نوع الوجبة
                </label>
                <input
                  type="text"
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">
              {mode === "catering"
                ? "ملاحظات إضافية (اختياري)"
                : "الصق لستة الطلبات أو اكتب احتياجك"}
            </label>
            <textarea
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="مثال: 15 شوال أرز مزة، 8 كرتون دجاج مجمد، 4 جالون زيت، 500 علبة إعاشة"
              className="w-full rounded-lg border p-3 text-sm"
              required={mode === "text"}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "جاري تجهيز السلة..." : "جهّز السلة بالذكاء الاصطناعي"}
          </button>
        </form>

        <section className="space-y-4 rounded-xl border p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">السلة المقترحة</h2>
            {result?.mealsCount && (
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                {result.mealsCount} وجبة
              </span>
            )}
          </div>

          {result?.summary && (
            <p className="rounded-lg bg-neutral-50 p-3 text-sm text-neutral-700">
              {result.summary}
            </p>
          )}

          {result?.missingInfoQuestions && result.missingInfoQuestions.length > 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="mb-1 font-semibold">توضيحات تحتاج تأكيد:</p>
              <ul className="list-disc pr-4">
                {result.missingInfoQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-400">
              ستظهر الأصناف هنا بعد توليد الطلب.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={`${item.searchQuery}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{item.searchQuery}</p>
                      <p className="text-xs text-neutral-500">
                        {item.unit} • {item.category}
                        {item.notes ? ` — ${item.notes}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(idx, -1)}
                        className="h-7 w-7 rounded border text-sm"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(idx, 1)}
                        className="h-7 w-7 rounded border text-sm"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="px-2 text-xs text-red-600"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleMoveToCart}
                className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
              >
                نقل الأصناف إلى السلة المجمعة ({items.length})
              </button>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
