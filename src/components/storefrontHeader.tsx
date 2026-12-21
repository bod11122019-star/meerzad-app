"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LogIn,
  Search,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { getSmartCartCount } from "@/lib/smart-order-cart";

interface StorefrontHeaderProps {
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  districtLabel?: string;
}

export default function StorefrontHeader({
  searchValue = "",
  onSearchChange,
  districtLabel = "المدينة المنورة",
}: StorefrontHeaderProps) {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [facilitySession, setFacilitySession] = useState<string | null>(null);

  useEffect(() => {
    const syncState = () => {
      setCartCount(getSmartCartCount());
      try {
        const raw = window.localStorage.getItem("meerzad_session_v1");
        if (raw) {
          const parsed = JSON.parse(raw) as { facilityName?: string };
          setFacilitySession(parsed.facilityName || null);
        } else {
          setFacilitySession(null);
        }
      } catch {
        setFacilitySession(null);
      }
    };

    syncState();
    window.addEventListener("storage", syncState);
    window.addEventListener("focus", syncState);
    return () => {
      window.removeEventListener("storage", syncState);
      window.removeEventListener("focus", syncState);
    };
  }, [pathname]);

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm"
    >
      <div className="bg-[#13294B] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Truck className="h-3.5 w-3.5 text-[#FF8A75]" />
              توصيل مجاني للطلبات فوق 1,000 ر.س في أحياء المدينة المنورة
            </span>
            <span className="hidden md:inline text-slate-300">
              فواتير ضريبية (VAT 15%) · سلسلة تبريد معتمدة · عقود آجل B2B
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <Building2 className="h-3.5 w-3.5 text-[#FF8A75]" />
            <span>التوصيل إلى: {facilitySession || districtLabel}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6533C] text-base font-black text-white shadow-sm">
              M
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-black tracking-tight text-[#13294B]">
                MEERZAD
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                توريد الضيافة والمقاهي
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold">
            <Link
              href="/"
              className={`rounded-lg px-3 py-2 transition ${
                pathname === "/"
                  ? "bg-[#FFF1EE] text-[#E6533C]"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              الرئيسية
            </Link>
            <Link
              href="/products"
              className={`rounded-lg px-3 py-2 transition ${
                pathname === "/products"
                  ? "bg-[#FFF1EE] text-[#E6533C]"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              المنتجات
            </Link>
            <Link
              href="/smart-order"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 transition ${
                pathname === "/smart-order"
                  ? "bg-[#FFF1EE] text-[#E6533C]"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E6533C]" />
              الطلب الذكي
            </Link>
            <Link
              href="/dashboard/orders"
              className={`rounded-lg px-3 py-2 transition ${
                pathname?.startsWith("/dashboard")
                  ? "bg-[#FFF1EE] text-[#E6533C]"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              الطلبات
            </Link>
          </nav>
        </div>

        {onSearchChange && (
          <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
            <div className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-[#F7F8FA] focus-within:border-[#E6533C] focus-within:bg-white">
              <Search className="mr-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ابحث عن البن، الحليب، التغليف، الأرز، أو الكود..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="order-2 flex items-center gap-2.5 md:order-3">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-[#13294B] transition hover:border-[#E6533C] hover:text-[#E6533C]"
          >
            <ShoppingBag className="h-4 w-4 text-[#E6533C]" />
            <span>السلة</span>
            {cartCount > 0 && (
              <span className="rounded-full bg-[#E6533C] px-2 py-0.5 text-xs font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#13294B] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#1d3d6e]"
          >
            <LogIn className="h-4 w-4" />
            <span>{facilitySession ? "حساب المنشأة" : "تسجيل الدخول"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
