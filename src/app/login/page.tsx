"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import { MEERZAD_ROLES, type MeerzadRole } from "@/lib/meerzad-data";
import { hasSupabaseEnv } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [facilityName, setFacilityName] = useState("كوفي نهله");
  const [email, setEmail] = useState("procurement@nahla-madinah.sa");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<MeerzadRole>("procurement_manager");
  const [paymentTerm, setPaymentTerm] = useState<"net30" | "net60" | "transfer">(
    "net30"
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !facilityName.trim()) {
      setError("يرجى إدخال اسم المنشأة والبريد الإلكتروني.");
      return;
    }

    setLoading(true);
    try {
      const sessionPayload = {
        facilityName: facilityName.trim(),
        email: email.trim(),
        role,
        paymentTerm,
        signedInAt: new Date().toISOString(),
        mode: hasSupabaseEnv ? "supabase" : "local_demo",
      };

      window.localStorage.setItem(
        "meerzad_session_v1",
        JSON.stringify(sessionPayload)
      );
      window.dispatchEvent(new Event("storage"));
      router.push("/products");
    } catch {
      setError("تعذر حفظ جلسة الدخول محلياً.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <StorefrontHeader />

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2 lg:items-center">
        <section className="space-y-5 rounded-3xl border border-slate-200 bg-[#13294B] p-7 text-white shadow-sm sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#FFD1C7]">
            <ShieldCheck className="h-4 w-4" />
            <span>بوابة حسابات المنشآت B2B — المدينة المنورة</span>
          </div>

          <h1 className="text-3xl font-black leading-tight">
            إدارة مشتريات الضيافة والمقاهي بحساب موحد
          </h1>
          <p className="text-sm leading-relaxed text-slate-200">
            سجّل الدخول لربط فروعك في المدينة المنورة، اعتماد أوامر الشراء،
            والاستفادة من الفواتير الضريبية الموحدة وخيارات السداد الآجل.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-xs text-slate-300">الفوترة والضريبة</p>
              <p className="mt-1 text-base font-extrabold">VAT 15% معتمدة</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-xs text-slate-300">حالة الاتصال</p>
              <p className="mt-1 text-base font-extrabold text-[#FFD1C7]">
                {hasSupabaseEnv ? "Supabase متصل" : "وضع تجريبي محلي"}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#FFD1C7] hover:underline"
            >
              <span>تصفح المنتجات كزائر أولاً</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-[#13294B]">تسجيل الدخول</h2>
            <p className="mt-1 text-sm text-slate-500">
              أدخل بيانات المنشأة والدور التشغيلي للمتابعة.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Building2 className="h-4 w-4 text-[#E6533C]" />
                <span>اسم المنشأة / المقهى / المطبخ</span>
              </label>
              <input
                type="text"
                required
                value={facilityName}
                onChange={(e) => setFacilityName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#E6533C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Mail className="h-4 w-4 text-[#E6533C]" />
                <span>البريد الإلكتروني للعمل</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#E6533C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Lock className="h-4 w-4 text-[#E6533C]" />
                <span>كلمة المرور</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#E6533C] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  الدور التشغيلي
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as MeerzadRole)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#E6533C] focus:outline-none"
                >
                  {MEERZAD_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.titleAr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  نظام السداد الافتراضي
                </label>
                <select
                  value={paymentTerm}
                  onChange={(e) =>
                    setPaymentTerm(
                      e.target.value as "net30" | "net60" | "transfer"
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#E6533C] focus:outline-none"
                >
                  <option value="net30">آجل 30 يوم</option>
                  <option value="net60">آجل 60 يوم</option>
                  <option value="transfer">تحويل بنكي فوري</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E6533C] py-3 text-sm font-extrabold text-white transition hover:bg-[#cf452f] disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{loading ? "جاري الدخول..." : "دخول إلى المنصة"}</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
