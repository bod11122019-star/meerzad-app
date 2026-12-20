export type OrderStatus = "قيد التجهيز" | "في الطريق (سلسلة تبريد)" | "تم التوريد";
export type PaymentStatus = "آجل 30 يوم" | "آجل 60 يوم" | "مدفوع";

export interface B2BOrder {
  id: string;
  facility: string;
  district: string;
  suppliersCount: number;
  totalSar: number;
  payment: PaymentStatus;
  status: OrderStatus;
  contractType: "عقد إعاشة موسمي" | "توريد أسبوعي" | "طلب فوري";
  dueDate: string;
}

export const ORDERS_STORAGE_KEY = "meerzad_b2b_orders_v1";

export const INITIAL_ORDERS: B2BOrder[] = [
  {
    id: "ORD-849210",
    facility: "مطبخ إعاشة طيبة المركزية",
    district: "المدينة المنورة - طريق ينبع",
    suppliersCount: 3,
    totalSar: 14850,
    payment: "آجل 30 يوم",
    status: "في الطريق (سلسلة تبريد)",
    contractType: "عقد إعاشة موسمي",
    dueDate: "2026-01-20",
  },
  {
    id: "ORD-849188",
    facility: "كوفي نهله (إطلالة جبل أحد)",
    district: "المدينة المنورة",
    suppliersCount: 2,
    totalSar: 3420,
    payment: "مدفوع",
    status: "تم التوريد",
    contractType: "توريد أسبوعي",
    dueDate: "مكتمل",
  },
  {
    id: "ORD-849154",
    facility: "مقهى جلسة غير",
    district: "المدينة المنورة",
    suppliersCount: 2,
    totalSar: 6150,
    payment: "آجل 60 يوم",
    status: "قيد التجهيز",
    contractType: "عقد إعاشة موسمي",
    dueDate: "2026-02-19",
  },
];

export function loadOrders(): B2BOrder[] {
  if (typeof window === "undefined") return INITIAL_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw) as B2BOrder[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders: B2BOrder[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

export function appendOrder(order: B2BOrder): B2BOrder[] {
  const current = loadOrders();
  const next = [order, ...current];
  saveOrders(next);
  return next;
}
