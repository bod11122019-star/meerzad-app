"use client";

import { useState } from "react";
import Link from "next/link";

type UnitTier = "شوال" | "كرتون" | "باليت";

interface SupplierOffer {
  supplier: string;
  district: string;
  pricePerUnit: number;
  minUnits: number;
  deliveryHours: string;
  certified: boolean;
}

interface CateringProduct {
  id: string;
  name: string;
  category: "حبوب وأرز" | "دواجن ولحوم" | "زيوت" | "تغليف إعاشة";
  expiryNote: string;
  basePrices: Record<UnitTier, number>;
  offers: SupplierOffer[];
}

const CATERING_PRODUCTS: CateringProduct[] = [
  {
    id: "rice-mazzah-40",
    name: "أرز مزة بسمتي (40 كجم)",
    category: "حبوب وأرز",
    expiryNote: "إنتاج حديث • شهادة منشأ معتمدة",
    basePrices: { شوال: 215, كرتون: 420, باليت: 4100 },
    offers: [
      {
        supplier: "مؤسسة الأفق للتوريد",
        district: "المدينة المنورة - طريق ينبع",
        pricePerUnit: 215,
        minUnits: 10,
        deliveryHours: "خلال 12 ساعة",
        certified: true,
      },
      {
        supplier: "شركة سنابل طيبة",
        district: "المدينة المنورة - المنطقة الصناعية",
        pricePerUnit: 222,
        minUnits: 5,
        deliveryHours: "خلال 6 ساعات",
        certified: true,
      },
    ],
  },
  {
    id: "chicken-frozen-10",
    name: "دجاج مجمد 1000 جم (كرتون 10 حبات)",
    category: "دواجن ولحوم",
    expiryNote: "سلسلة تبريد -18° • متوافق مع SFDA",
    basePrices: { شوال: 145, كرتون: 145, باليت: 5600 },
    offers: [
      {
        supplier: "مبردات المدينة للإعاشة",
        district: "المدينة المنورة - طريق المطار",
        pricePerUnit: 145,
        minUnits: 15,
        deliveryHours: "خلال 8 ساعات",
        certified: true,
      },
      {
        supplier: "مزارع الشمال للتوريد",
        district: "المدينة المنورة - المستودعات",
        pricePerUnit: 152,
        minUnits: 8,
        deliveryHours: "خلال 24 ساعة",
        certified: true,
      },
    ],
  },
  {
    id: "catering-boxes-500",
    name: "علب إعاشة حرارية مقسمة (500 قطعة)",
    category: "تغليف إعاشة",
    expiryNote: "صالحة للطعام الساخن • مقاومة للتسرب",
    basePrices: { شوال: 190, كرتون: 190, باليت: 3400 },
    offers: [
      {
        supplier: "تغليف طيبة للجملة",
        district: "المدينة المنورة - طريق تبوك",
        pricePerUnit: 190,
        minUnits: 6,
        deliveryHours: "خلال 12 ساعة",
        certified: true,
      },
    ],
  },
];

export default function CateringPortalPage() {
  const [unitTier, setUnitTier] = useState<UnitTier>("شوال");
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [selectedProductId, setSelectedProductId] = useState<string>(
    CATERING_PRODUCTS[0].id
  );

  const categories = [
    "الكل",
    "حبوب وأرز",
    "دواجن ولحوم",
    "زيوت",
    "تغليف إعاشة",
  ];

  const filteredProducts =
    selectedCategory === "الكل"
      ? CATERING_PRODUCTS
      : CATERING_PRODUCTS.filter((p) => p.category === selectedCategory);

  const activeProduct =
    CATERING_PRODUCTS.find((p) => p.id === selectedProductId) ??
    CATERING_PRODUCTS[0];

  return (
    <main dir="rtl" className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-2xl font-bold">
            بوابة مطابخ الإعاشة — ميير زاد
          </h1>
          <p className="text-sm text-neutral-500">
            توريد جملة، مقارنة أسعار الموردين في المدينة المنورة، وعقود موسمية.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/smart-order"
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50"
          >
            المساعد الذكي وحاسبة الوجبات
          </Link>
          <Link
            href="/catering/rfq"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
          >
            طلب عرض سعر (RFQ)
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border ${
                selectedCategory === cat
                  ? "bg-black text-white border-black"
                  : "text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border p-1 text-xs">
          {(["شوال", "كرتون", "باليت"] as UnitTier[]).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setUnitTier(tier)}
              className={`rounded-md px-3 py-1.5 font-medium ${
                unitTier === tier ? "bg-black text-white" : "text-neutral-600"
              }`}
            >
              تسعير {tier}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {filteredProducts.map((product) => {
            const isSelected = product.id === activeProduct.id;
            return (
              <div
                key={product.id}
                onClick={() => setSelectedProductId(product.id)}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  isSelected ? "border-black bg-neutral-50/70" : "hover:bg-neutral-50"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded bg-neutral-200/70 px-2 py-0.5 text-[11px]">
                      {product.category}
                    </span>
                    <h2 className="mt-1.5 text-base font-semibold">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-xs text-neutral-500">
                      {product.expiryNote}
                    </p>
                  </div>

                  <div className="text-left">
                    <p className="text-xs text-neutral-500">يبدأ من ({unitTier})</p>
                    <p className="text-lg font-bold">
                      {product.basePrices[unitTier]} ر.س
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="rounded-xl border p-5 space-y-4 h-fit">
          <div>
            <p className="text-xs text-neutral-500">مقارنة عروض الموردين</p>
            <h3 className="text-base font-bold">{activeProduct.name}</h3>
          </div>

          <div className="space-y-3">
            {activeProduct.offers.map((offer, i) => (
              <div key={i} className="rounded-lg border p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {offer.supplier}
                  </span>
                  <span className="text-sm font-bold text-emerald-700">
                    {offer.pricePerUnit} ر.س
                  </span>
                </div>
                <p className="text-xs text-neutral-500">{offer.district}</p>
                <div className="flex items-center justify-between text-[11px] text-neutral-600">
                  <span>الحد الأدنى: {offer.minUnits} {unitTier}</span>
                  <span>{offer.deliveryHours}</span>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/catering/rfq"
            className="block w-full rounded-lg bg-black py-2.5 text-center text-sm font-medium text-white"
          >
            اطلب تسعير مخصص للكميات الكبيرة
          </Link>
        </aside>
      </div>
    </main>
  );
}
