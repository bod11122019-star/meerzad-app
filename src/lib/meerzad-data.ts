export type MeerzadRole =
  | "owner"
  | "procurement_manager"
  | "branch_manager"
  | "barista_lead"
  | "warehouse_lead"
  | "finance_lead"
  | "supplier_rep";

export type OrderStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "dispatched"
  | "delivered";

export interface CatalogItem {
  id: string;
  sku: string;
  nameAr: string;
  category: "Specialty Coffee" | "Dairy & Cold Chain" | "Packaging & Cups" | "Syrups & Bases";
  unit: string;
  unitPriceSar: number;
  recommendedQty: number;
  stockDaysLeft: number;
  supplierName: string;
  madinahZone: string;
  aiConfidence: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  branchName: string;
  district: string;
  supplierName: string;
  itemsCount: number;
  totalSar: number;
  status: OrderStatus;
  etaLabel: string;
  createdAtLabel: string;
  aiNote: string;
}

export const MEERZAD_ROLES: {
  id: MeerzadRole;
  titleAr: string;
  subtitleAr: string;
}[] = [
  {
    id: "owner",
    titleAr: "مالك المنشأة",
    subtitleAr: "الاعتماد المالي والسيولة في المدينة المنورة",
  },
  {
    id: "procurement_manager",
    titleAr: "مدير المشتريات",
    subtitleAr: "التوصيات الذكية وعقود الموردين",
  },
  {
    id: "branch_manager",
    titleAr: "مدير الفرع",
    subtitleAr: "إعادة الطلب والاستلام اليومي",
  },
  {
    id: "barista_lead",
    titleAr: "مسؤول البارستا",
    subtitleAr: "البن والحليب والمستلزمات التشغيلية",
  },
  {
    id: "warehouse_lead",
    titleAr: "أمين المستودع",
    subtitleAr: "الجرد وسلسلة التبريد والدفعات",
  },
  {
    id: "finance_lead",
    titleAr: "المسؤول المالي",
    subtitleAr: "فواتير الضريبة والتسويات",
  },
  {
    id: "supplier_rep",
    titleAr: "مندوب المورد",
    subtitleAr: "تجهيز الشحنات وجدولة التوصيل",
  },
];

export const MADINAH_CATALOG: CatalogItem[] = [
  {
    id: "itm-1",
    sku: "MRZ-COF-01",
    nameAr: "محصول إثيوبيا يرقاتشيف (1 كجم × 6 أكياس)",
    category: "Specialty Coffee",
    unit: "كرتون (6 كجم)",
    unitPriceSar: 432,
    recommendedQty: 4,
    stockDaysLeft: 2,
    supplierName: "محمصة طيبة المختصة",
    madinahZone: "طريق الملك عبدالله — المدينة المنورة",
    aiConfidence: 96,
  },
  {
    id: "itm-2",
    sku: "MRZ-DRY-02",
    nameAr: "حليب باريستا طازج كامل الدسم (12 × 1 لتر)",
    category: "Dairy & Cold Chain",
    unit: "كرتون (12 لتر)",
    unitPriceSar: 84,
    recommendedQty: 10,
    stockDaysLeft: 1,
    supplierName: "ألبان العوالي المبردة",
    madinahZone: "العوالي — المدينة المنورة",
    aiConfidence: 98,
  },
  {
    id: "itm-3",
    sku: "MRZ-PKG-03",
    nameAr: "أكواب ورقية مزدوجة الجدار 8 أونص + أغطية (1000 كوب)",
    category: "Packaging & Cups",
    unit: "صندوق (1000 قطعة)",
    unitPriceSar: 195,
    recommendedQty: 3,
    stockDaysLeft: 4,
    supplierName: "مشارف للتغليف التجاري",
    madinahZone: "المنطقة الصناعية — المدينة المنورة",
    aiConfidence: 91,
  },
  {
    id: "itm-4",
    sku: "MRZ-SYR-04",
    nameAr: "سيروب فانيليا مدغشقر وموكا احترافي (6 × 1 لتر)",
    category: "Syrups & Bases",
    unit: "صندوق (6 عبوات)",
    unitPriceSar: 210,
    recommendedQty: 2,
    stockDaysLeft: 5,
    supplierName: "إمداد الضيافة المدينة",
    madinahZone: "قباء — المدينة المنورة",
    aiConfidence: 88,
  },
];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: "po-101",
    poNumber: "PO-MDN-2026-084",
    branchName: "فرع طريق الأمير محمد بن عبدالعزيز",
    district: "بني حارثة / العوالي",
    supplierName: "ألبان العوالي المبردة",
    itemsCount: 10,
    totalSar: 840,
    status: "pending_approval",
    etaLabel: "غداً 07:30 ص",
    createdAtLabel: "اليوم، 08:15 م",
    aiNote: "ارتفاع متوقع في استهلاك الحليب بنسبة 24% خلال عطلة نهاية الأسبوع.",
  },
  {
    id: "po-102",
    poNumber: "PO-MDN-2026-083",
    branchName: "فرع طريق سلطانة",
    district: "سلطانة",
    supplierName: "محمصة طيبة المختصة",
    itemsCount: 4,
    totalSar: 1728,
    status: "dispatched",
    etaLabel: "اليوم، 11:00 م",
    createdAtLabel: "اليوم، 02:40 م",
    aiNote: "الشحنة خرجت من المحمصة ومجدولة قبل ذروة المساء.",
  },
  {
    id: "po-103",
    poNumber: "PO-MDN-2026-082",
    branchName: "فرع طريق الملك عبدالله",
    district: "طريق الملك عبدالله",
    supplierName: "مشارف للتغليف التجاري",
    itemsCount: 3,
    totalSar: 585,
    status: "delivered",
    etaLabel: "تم الاستلام",
    createdAtLabel: "أمس، 04:10 م",
    aiNote: "تمت مطابقة الفاتورة والكميات في المستودع بنجاح.",
  },
];

export function formatSar(amount: number): string {
  return `${amount.toLocaleString("en-US")} ر.س`;
}