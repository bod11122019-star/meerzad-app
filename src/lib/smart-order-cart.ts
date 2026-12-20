import type { SmartOrderResponse } from "@/types/smart-order";

export const SMART_CART_STORAGE_KEY = "meerzad_smart_cart_v1";

export interface StoredCartLine {
  id: string;
  supplier: string;
  supplierMinOrder: number;
  name: string;
  unit: string;
  unitPrice: number;
  qty: number;
  category?: SmartOrderResponse["items"][number]["category"];
  notes?: string;
}

const DEFAULT_SUPPLIER_BY_CATEGORY: Record<
  SmartOrderResponse["items"][number]["category"],
  { supplier: string; minOrder: number; estimatedPrice: number }
> = {
  catering_bulk: {
    supplier: "مؤسسة الأفق للتوريد",
    minOrder: 1000,
    estimatedPrice: 215,
  },
  cafe_specialty: {
    supplier: "محامص طيبة المختصة",
    minOrder: 600,
    estimatedPrice: 95,
  },
  packaging: {
    supplier: "تغليف طيبة للجملة",
    minOrder: 500,
    estimatedPrice: 190,
  },
  general: {
    supplier: "شركة سنابل طيبة",
    minOrder: 800,
    estimatedPrice: 140,
  },
};

export function mapSmartItemsToCartLines(
  items: SmartOrderResponse["items"]
): StoredCartLine[] {
  return items.map((item, idx) => {
    const fallback =
      DEFAULT_SUPPLIER_BY_CATEGORY[item.category] ??
      DEFAULT_SUPPLIER_BY_CATEGORY.general;

    return {
      id: `ai-${Date.now()}-${idx}`,
      supplier: fallback.supplier,
      supplierMinOrder: fallback.minOrder,
      name: item.searchQuery,
      unit: item.unit,
      unitPrice: fallback.estimatedPrice,
      qty: Math.max(1, item.quantity),
      category: item.category,
      notes: item.notes,
    };
  });
}

export function saveSmartCartLines(lines: StoredCartLine[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SMART_CART_STORAGE_KEY, JSON.stringify(lines));
}

export function loadSmartCartLines(): StoredCartLine[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SMART_CART_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCartLine[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}
