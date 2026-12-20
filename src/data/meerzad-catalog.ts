export type CatalogCategory =
  | "الكل"
  | "البن والحليب"
  | "التغليف والأكواب"
  | "الإعاشة والمجمدات"
  | "الزيوت والمواد الجافة";

export interface CatalogItem {
  sku: string;
  name: string;
  category: Exclude<CatalogCategory, "الكل">;
  supplier: string;
  supplierMinOrder: number;
  unit: string;
  unitPriceSar: number;
  stockStatus: "متوفر للتوريد" | "كمية محدودة";
  coldChain: boolean;
  supportedDistrictIds: string[];
  matchScore?: number;
}

const ALL_IDS = [
  "markazia", "sultanah", "qibaa", "banidhafar", "sadiqiyah", "difa",
  "awali", "harra-sharq", "shuran", "iskaan", "qurban", "hijra",
  "uhud", "khalidiyah", "harra-gharb", "mabouth", "nakheel", "ranuna",
  "king-abdullah", "prince-mohammed", "yanbu-road", "tabuk-road", "airport-road", "aziziyah",
];

export const MEERZAD_CATALOG: CatalogItem[] = [
  {
    sku: "MRZ-DRY-02",
    name: "حليب باريستا طازج كامل الدسم (12 × 1 لتر)",
    category: "البن والحليب",
    supplier: "ألبان العوالي المبردة",
    supplierMinOrder: 600,
    unit: "كرتون",
    unitPriceSar: 84,
    stockStatus: "متوفر للتوريد",
    coldChain: true,
    supportedDistrictIds: ALL_IDS,
    matchScore: 98,
  },
  {
    sku: "MRZ-COF-41",
    name: "محصول إثيوبيا يرقاتشيف محمصة طيبة (1 كجم × 6 أكياس)",
    category: "البن والحليب",
    supplier: "محمصة طيبة المختصة",
    supplierMinOrder: 900,
    unit: "صندوق",
    unitPriceSar: 510,
    stockStatus: "متوفر للتوريد",
    coldChain: false,
    supportedDistrictIds: ALL_IDS,
    matchScore: 96,
  },
  {
    sku: "MRZ-PKG-14",
    name: "أكواب ورقية مزدوجة الجدار 8 أونص + أغطية (1000 قطعة)",
    category: "التغليف والأكواب",
    supplier: "تغليف طيبة للجملة",
    supplierMinOrder: 500,
    unit: "كرتون",
    unitPriceSar: 165,
    stockStatus: "متوفر للتوريد",
    coldChain: false,
    supportedDistrictIds: ALL_IDS,
    matchScore: 94,
  },
  {
    sku: "MRZ-CAT-09",
    name: "أرز مزة بسمتي درجة أولى (40 كجم)",
    category: "الزيوت والمواد الجافة",
    supplier: "مؤسسة الأفق للتوريد",
    supplierMinOrder: 1000,
    unit: "شوال",
    unitPriceSar: 215,
    stockStatus: "متوفر للتوريد",
    coldChain: false,
    supportedDistrictIds: ALL_IDS,
    matchScore: 95,
  },
  {
    sku: "MRZ-CLD-19",
    name: "دجاج مبرد/مجمد 1000 جم (كرتون 10 حبات)",
    category: "الإعاشة والمجمدات",
    supplier: "مبردات المدينة للإعاشة",
    supplierMinOrder: 1200,
    unit: "كرتون",
    unitPriceSar: 145,
    stockStatus: "كمية محدودة",
    coldChain: true,
    supportedDistrictIds: ALL_IDS,
    matchScore: 92,
  },
];
