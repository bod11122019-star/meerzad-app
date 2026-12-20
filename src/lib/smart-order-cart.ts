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

let lineCounter = 0;

function createLineId(prefix: string): string {
  lineCounter += 1;
  return `${prefix}-${Date.now()}-${lineCounter}`;
}

export function mapSmartItemsToCartLines(
  items: SmartOrderResponse["items"]
): StoredCartLine[] {
  return items.map((item, idx) => {
    const fallback =
      DEFAULT_SUPPLIER_BY_CATEGORY[item.category] ??
      DEFAULT_SUPPLIER_BY_CATEGORY.general;

    return {
      id: createLineId(`ai-${idx}`),
      supplier: fallback.supplier,
      supplierMinOrder: fallback.minOrder,
      name: item.searchQuery,
      unit: item.unit,
      unitPrice: fallback.estimatedPrice,
      qty: Math.max(1, Number(item.quantity) || 1),
      category: item.category,
      notes: item.notes,
    };
  });
}

export function saveSmartCartLines(lines: StoredCartLine[]): void {
  if (typeof window === "undefined") return;
  try {
    const sanitized = lines
      .filter((line) => line && typeof line.name === "string" && line.name.trim())
      .map((line) => ({
        ...line,
        qty: Math.max(1, Number(line.qty) || 1),
        unitPrice: Math.max(0, Number(line.unitPrice) || 0),
        supplierMinOrder: Math.max(0, Number(line.supplierMinOrder) || 0),
      }));
    window.localStorage.setItem(SMART_CART_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // تجاهل أخطاء التخزين في أوضاع التصفح المقيدة
  }
}

export function loadSmartCartLines(): StoredCartLine[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SMART_CART_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;

    const valid = parsed
      .filter(
        (item): item is StoredCartLine =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as StoredCartLine).name === "string" &&
          typeof (item as StoredCartLine).supplier === "string"
      )
      .map((item, idx) => ({
        ...item,
        id: item.id || createLineId(`stored-${idx}`),
        qty: Math.max(1, Number(item.qty) || 1),
        unitPrice: Math.max(0, Number(item.unitPrice) || 0),
        supplierMinOrder: Math.max(0, Number(item.supplierMinOrder) || 0),
      }));

    return valid.length > 0 ? valid : null;
  } catch {
    return null;
  }
}

export function clearSmartCartLines(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SMART_CART_STORAGE_KEY);
  } catch {
    // تجاهل أخطاء التخزين
  }
}

export function getSmartCartCount(): number {
  const lines = loadSmartCartLines();
  if (!lines) return 0;
  return lines.reduce((sum, line) => sum + (Number(line.qty) || 0), 0);
}
