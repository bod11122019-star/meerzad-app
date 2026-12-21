"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  MapPin,
  Phone,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import { MADINAH_DISTRICTS } from "@/data/madinah-districts";

interface RfqSubmission {
  referenceId: string;
  kitchenName: string;
  contactName: string;
  phone: string;
  district: string;
  deliverySchedule: string;
  paymentTerms: string;
  itemsList: string;
  submittedAt: string;
}

interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

const DELIVERY_OPTIONS: SelectOption[] = [
  {
    value: "توريد موسمي / عقود",
    label: "توريد موسمي / عقود",
    hint: "تسعير تعاقدي للكميات الكبيرة",
  },
  {
    value: "توريد يومي مجدول",
    label: "توريد يومي مجدول",
    hint: "مناسب للمطابخ المركزية والإعاشة",
  },
  {
    value: "توريد أسبوعي",
    label: "توريد أسبوعي",
    hint: "تثبيت دفعات أسبوعية منتظمة",
  },
  {
    value: "شحنة واحدة (باليت/جملة)",
    label: "شحنة واحدة (باليت/جملة)",
    hint: "توريد مباشر لمرة واحدة",
  },
];

const PAYMENT_OPTIONS: SelectOption[] = [
  {
    value: "آجل 30 يوم (B2B)",
    label: "آجل 30 يوم (B2B)",
    hint: "للمنشآت المعتمدة",
  },
  {
    value: "آجل 60 يوم (B2B)",
    label: "آجل 60 يوم (B2B)",
    hint: "لعقود الإعاشة الكبرى",
  },
  {
    value: "تحويل بنكي عند التوريد",
    label: "تحويل بنكي عند التوريد",
    hint: "تسوية مباشرة مع الفاتورة الضريبية",
  },
];

const DISTRICT_OPTIONS: SelectOption[] = [
  { value: "المدينة المنورة", label: "المدينة المنورة — نطاق عام" },
  ...MADINAH_DISTRICTS.map((d) => ({
    value: d.name,
    label: `${d.name} — ${d.sector}`,
    hint: `~${d.etaMinutes} دقيقة`,
  })),
];

const RFQ_STORAGE_KEY = "meerzad_rfq_submissions_v1";

function StyledSelect({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
        {icon}
        <span>{label}</span>
      </label>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-[#F7F8FA] px-3.5 py-2.5 text-right text-sm font-semibold text-slate-900 transition cursor-pointer ${
          open
            ? "border-[#E6533C] bg-white ring-2 ring-[#E6533C]/15"
            : "border-slate-300 hover:border-slate-400 hover:bg-white"
        }`}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
            open ? "rotate-180 text-[#E6533C]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 left-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-right text-sm transition cursor-pointer ${
                  isSelected
                    ? "bg-[#FFF1EE] font-bold text-[#E6533C]"
                    : "text-slate-800 hover:bg-slate-100"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {opt.hint && (
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {opt.hint}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CateringRfqPage() {
  const [kitchenName, setKitchenName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("المدينة المنورة");
  const [deliverySchedule, setDeliverySchedule] = useState(
    "توريد موسمي / عقود"
  );
  const [paymentTerms, setPaymentTerms] = useState("آجل 30 يوم (B2B)");
  const [itemsList, setItemsList] = useState("");
  const [submitted, setSubmitted] = useState<RfqSubmission | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ref = `RFQ-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: RfqSubmission = {
      referenceId: ref,
      kitchenName: kitchenName.trim() || "مطبخ إعاشة",
      contactName: contactName.trim(),
      phone: phone.trim(),
      district,
      deliverySchedule,
      paymentTerms,
      itemsList: itemsList.trim(),
      submittedAt: new Date().toLocaleString("ar-SA"),
    };

    try {
      const existingRaw = window.localStorage.getItem(RFQ_STORAGE_KEY);
      const existing: RfqSubmission[] = existingRaw
        ? JSON.parse(existingRaw)
        : [];
      window.localStorage.setItem(
        RFQ_STORAGE_KEY,
        JSON.stringify([record, ...existing])
      );
    } catch {
      // تجاهل أخطاء التخزين المحلي
    }

    setSubmitted(record);
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <StorefrontHeader districtLabel={district} />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <section className="rounded-3xl border border-slate-200 bg-gradient-to-l from-[#13294B] via-[#1B3A6B] to-[#E6533C] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#FFD1C7]" />
                <span>بوابة المناقصات والعقود — MEERZAD B2B</span>
              </div>
              <h1 className="text-2xl font-black sm:text-3xl">
                طلب عرض سعر لمطابخ الإعاشة (RFQ)
              </h1>
              <p className="max-w-2xl text-sm text-slate-100/90">
                ارفع قائمة الكميات الكبيرة أو التوريد المجدول ليقدّم موردو ميير
                زاد في المدينة المنورة عروضهم التنافسية.
              </p>
            </div>

            <Link
              href="/catering"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#13294B] transition hover:bg-slate-100"
            >
              <ArrowRight className="h-4 w-4 text-[#E6533C]" />
              <span>العودة لبوابة الإعاشة</span>
            </Link>
          </div>
        </section>

        {submitted ? (
          <section className="space-y-5 rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                <h2 className="text-xl font-black text-[#13294B]">
                  تم تسجيل طلب عرض السعر بنجاح
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-200">
                {submitted.referenceId}
              </span>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-4">
                <p className="text-xs font-medium text-slate-500">الجهة الطالبة</p>
                <p className="mt-1 font-extrabold text-[#13294B]">
                  {submitted.kitchenName}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-4">
                <p className="text-xs font-medium text-slate-500">نطاق التوصيل</p>
                <p className="mt-1 font-extrabold text-[#13294B]">
                  {submitted.district}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-4">
                <p className="text-xs font-medium text-slate-500">نظام التوريد</p>
                <p className="mt-1 font-extrabold text-[#13294B]">
                  {submitted.deliverySchedule}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-4">
                <p className="text-xs font-medium text-slate-500">شروط السداد</p>
                <p className="mt-1 font-extrabold text-[#13294B]">
                  {submitted.paymentTerms}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-4 sm:col-span-2">
                <p className="text-xs font-medium text-slate-500">وقت التسجيل</p>
                <p className="mt-1 font-extrabold text-[#13294B]">
                  {submitted.submittedAt}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-4">
              <p className="mb-1 text-xs font-bold text-slate-500">
                الأصناف المطلوبة
              </p>
              <p className="whitespace-pre-line text-sm text-slate-800">
                {submitted.itemsList}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(null);
                  setItemsList("");
                }}
                className="rounded-xl bg-[#E6533C] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#cf452f] cursor-pointer"
              >
                إرسال طلب جديد
              </button>
              <Link
                href="/smart-order"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#13294B] transition hover:bg-slate-50"
              >
                <Sparkles className="h-4 w-4 text-[#E6533C]" />
                <span>تجهيز قائمة بالمساعد الذكي</span>
              </Link>
              <Link
                href="/products"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                تصفح المنتجات
              </Link>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <ClipboardList className="h-5 w-5 text-[#E6533C]" />
              <h2 className="text-lg font-black text-[#13294B]">
                بيانات المنشأة ونطاق التوريد
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Building2 className="h-4 w-4 text-[#E6533C]" />
                  <span>اسم مطبخ الإعاشة / المنشأة</span>
                </label>
                <input
                  type="text"
                  required
                  value={kitchenName}
                  onChange={(e) => setKitchenName(e.target.value)}
                  placeholder="مثال: مطبخ إعاشة طيبة المركزية"
                  className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E6533C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <User className="h-4 w-4 text-[#E6533C]" />
                  <span>اسم مسؤول المشتريات</span>
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E6533C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Phone className="h-4 w-4 text-[#E6533C]" />
                  <span>رقم الجوال / واتساب</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xxxxxxxx"
                  className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E6533C] focus:bg-white focus:outline-none"
                />
              </div>

              <StyledSelect
                label="نطاق التوصيل"
                icon={<MapPin className="h-4 w-4 text-[#E6533C]" />}
                value={district}
                options={DISTRICT_OPTIONS}
                onChange={setDistrict}
              />

              <StyledSelect
                label="نظام التوريد المطلوب"
                icon={<ClipboardList className="h-4 w-4 text-[#E6533C]" />}
                value={deliverySchedule}
                options={DELIVERY_OPTIONS}
                onChange={setDeliverySchedule}
              />

              <StyledSelect
                label="شروط السداد المفضلة"
                icon={<CreditCard className="h-4 w-4 text-[#E6533C]" />}
                value={paymentTerms}
                options={PAYMENT_OPTIONS}
                onChange={setPaymentTerms}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                قائمة الأصناف والكميات المطلوبة
              </label>
              <textarea
                rows={6}
                required
                value={itemsList}
                onChange={(e) => setItemsList(e.target.value)}
                placeholder="مثال: 200 شوال أرز مزة 40 كجم، 120 كرتون دجاج مجمد 1000 جم، 50 جالون زيت، 5000 علبة إعاشة حرارية"
                className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#E6533C] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E6533C] py-3 text-sm font-extrabold text-white transition hover:bg-[#cf452f] cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>إرسال طلب عرض السعر للموردين</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
