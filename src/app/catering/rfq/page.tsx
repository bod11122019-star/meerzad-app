"use client";

import { useState } from "react";
import Link from "next/link";

interface RfqSubmission {
  referenceId: string;
  kitchenName: string;
  deliverySchedule: string;
  paymentTerms: string;
  submittedAt: string;
}

export default function CateringRfqPage() {
  const [kitchenName, setKitchenName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("المدينة المنورة");
  const [deliverySchedule, setDeliverySchedule] = useState("توريد موسمي / عقود");
  const [paymentTerms, setPaymentTerms] = useState("آجل 30 يوم (B2B)");
  const [itemsList, setItemsList] = useState("");
  const [submitted, setSubmitted] = useState<RfqSubmission | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ref = `RFQ-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmitted({
      referenceId: ref,
      kitchenName: kitchenName.trim() || "مطبخ إعاشة",
      deliverySchedule,
      paymentTerms,
      submittedAt: new Date().toLocaleString("ar-SA"),
    });
  }

  return (
    <main dir="rtl" className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-2xl font-bold">
            طلب عرض سعر لمطابخ الإعاشة (RFQ)
          </h1>
          <p className="text-sm text-neutral-500">
            ارفع قائمة الكميات الكبيرة أو التوريد المجدول ليقدّم موردو ميير زاد عروضهم.
          </p>
        </div>

        <Link
          href="/catering"
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50"
        >
          العودة لبوابة الإعاشة
        </Link>
      </div>

      {submitted ? (
        <section className="rounded-xl border border-emerald-300 bg-emerald-50/60 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-emerald-900">
              تم تسجيل طلب عرض السعر بنجاح
            </h2>
            <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-medium text-white">
              {submitted.referenceId}
            </span>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg bg-white p-3 border">
              <p className="text-xs text-neutral-500">الجهة الطالبة</p>
              <p className="font-semibold">{submitted.kitchenName}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border">
              <p className="text-xs text-neutral-500">نظام التوريد</p>
              <p className="font-semibold">{submitted.deliverySchedule}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border">
              <p className="text-xs text-neutral-500">شروط السداد</p>
              <p className="font-semibold">{submitted.paymentTerms}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border">
              <p className="text-xs text-neutral-500">وقت التسجيل</p>
              <p className="font-semibold">{submitted.submittedAt}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                setItemsList("");
              }}
              className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
            >
              إرسال طلب جديد
            </button>
            <Link
              href="/smart-order"
              className="rounded-lg border bg-white px-4 py-2 text-sm font-medium"
            >
              تجهيز قائمة بالمساعد الذكي
            </Link>
          </div>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                اسم مطبخ الإعاشة / المنشأة
              </label>
              <input
                type="text"
                required
                value={kitchenName}
                onChange={(e) => setKitchenName(e.target.value)}
                placeholder="مثال: مطبخ إعاشة طيبة المركزية"
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                اسم مسؤول المشتريات
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="الاسم الثلاثي"
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                رقم الجوال / واتساب
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05xxxxxxxx"
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                نطاق التوصيل
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                نظام التوريد المطلوب
              </label>
              <select
                value={deliverySchedule}
                onChange={(e) => setDeliverySchedule(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm bg-white"
              >
                <option value="توريد موسمي / عقود">توريد موسمي / عقود</option>
                <option value="توريد يومي مجدول">توريد يومي مجدول</option>
                <option value="توريد أسبوعي">توريد أسبوعي</option>
                <option value="شحنة واحدة (باليت/جملة)">شحنة واحدة (باليت/جملة)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                شروط السداد المفضلة
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm bg-white"
              >
                <option value="آجل 30 يوم (B2B)">آجل 30 يوم (B2B)</option>
                <option value="آجل 60 يوم (B2B)">آجل 60 يوم (B2B)</option>
                <option value="تحويل بنكي عند التوريد">تحويل بنكي عند التوريد</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              قائمة الأصناف والكميات المطلوبة
            </label>
            <textarea
              rows={6}
              required
              value={itemsList}
              onChange={(e) => setItemsList(e.target.value)}
              placeholder="مثال: 200 شوال أرز مزة 40 كجم، 120 كرتون دجاج مجمد 1000 جم، 50 جالون زيت، 5000 علبة إعاشة حرارية"
              className="w-full rounded-lg border p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-black py-2.5 text-sm font-medium text-white"
          >
            إرسال طلب عرض السعر للموردين
          </button>
        </form>
      )}
    </main>
  );
}
