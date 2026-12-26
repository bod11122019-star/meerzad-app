import type {
  AuditFinding,
  ExtractedInvoiceItem,
  MatchedOrderItem,
  SmartOrderAuditReport,
} from "@/types/smart-order";

export interface CatalogProductLite {
  id: string;
  name: string;
  price?: number;
  stock?: number;
}

function normalizeArabicText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findCatalogMatch(
  itemName: string,
  catalog: CatalogProductLite[]
): CatalogProductLite | undefined {
  const target = normalizeArabicText(itemName);
  if (!target) return undefined;

  const exact = catalog.find((p) => normalizeArabicText(p.name) === target);
  if (exact) return exact;

  const tokens = target.split(" ").filter((t) => t.length >= 2);
  if (!tokens.length) return undefined;

  return catalog.find((p) => {
    const candidate = normalizeArabicText(p.name);
    return tokens.every((token) => candidate.includes(token));
  });
}

export function buildMatchedOrderAndAudit(params: {
  extractedItems: ExtractedInvoiceItem[];
  catalog: CatalogProductLite[];
  invoiceSubtotal?: number;
  vatRate?: number;
}) {
  const { extractedItems, catalog, invoiceSubtotal, vatRate = 0.15 } = params;

  const availableItems: MatchedOrderItem[] = [];
  const unavailableItems: MatchedOrderItem[] = [];
  const findings: AuditFinding[] = [];

  let calculatedSubtotal = 0;

  for (const rawItem of extractedItems) {
    const qty =
      Number.isFinite(rawItem.quantity) && rawItem.quantity > 0
        ? rawItem.quantity
        : 1;
    const match = findCatalogMatch(rawItem.name, catalog);
    const inStock = Boolean(
      match && (match.stock === undefined || match.stock > 0)
    );

    if (
      typeof rawItem.invoiceUnitPrice === "number" &&
      rawItem.invoiceUnitPrice > 0
    ) {
      const expectedLineTotal = Number(
        (qty * rawItem.invoiceUnitPrice).toFixed(2)
      );
      calculatedSubtotal += expectedLineTotal;

      if (
        typeof rawItem.invoiceTotalPrice === "number" &&
        Math.abs(rawItem.invoiceTotalPrice - expectedLineTotal) > 0.5
      ) {
        findings.push({
          severity: "warning",
          code: "price_mismatch",
          itemName: rawItem.name,
          message: `فرق في إجمالي الصنف "${rawItem.name}": الفاتورة تذكر ${rawItem.invoiceTotalPrice} والمتوقع (${qty} × ${rawItem.invoiceUnitPrice}) هو ${expectedLineTotal}.`,
        });
      }
    } else if (rawItem.invoiceTotalPrice !== undefined) {
      findings.push({
        severity: "info",
        code: "missing_price",
        itemName: rawItem.name,
        message: `سعر الوحدة غير واضح في الفاتورة للصنف "${rawItem.name}".`,
      });
    }

    if (match && inStock) {
      availableItems.push({
        ...rawItem,
        quantity: qty,
        status: "available",
        catalogProductId: match.id,
        catalogName: match.name,
        catalogPrice: match.price,
        canPreorder: false,
        availabilityMessage: "متوفر الآن ويمكن إضافته للسلة.",
      });
    } else {
      findings.push({
        severity: "info",
        code: "out_of_catalog",
        itemName: rawItem.name,
        message: `الصنف "${rawItem.name}" غير متوفر حالياً في كتالوج المنصة؛ متاح للطلب المسبق.`,
      });

      unavailableItems.push({
        ...rawItem,
        quantity: qty,
        status: "coming_soon",
        catalogProductId: match?.id,
        catalogName: match?.name,
        catalogPrice: match?.price,
        canPreorder: true,
        availabilityMessage: "ستتوفر قريباً — يمكنك الطلب المسبق.",
      });
    }
  }

  if (
    typeof invoiceSubtotal === "number" &&
    calculatedSubtotal > 0 &&
    Math.abs(invoiceSubtotal - calculatedSubtotal) > 1
  ) {
    findings.push({
      severity: "warning",
      code: "vat_check",
      message: `إجمالي الفاتورة (${invoiceSubtotal}) يختلف عن مجموع البنود المحسوب (${calculatedSubtotal.toFixed(2)})؛ راجع الضريبة (15%) أو الخصومات.`,
    });
  }

  const audit: SmartOrderAuditReport = {
    checkedItemsCount: extractedItems.length,
    availableCount: availableItems.length,
    comingSoonCount: unavailableItems.length,
    invoiceSubtotal,
    calculatedSubtotal: Number(calculatedSubtotal.toFixed(2)),
    vatRate,
    findings,
  };

  const lines: string[] = [];
  if (availableItems.length > 0) {
    lines.push(
      `الأصناف المتوفرة (${availableItems.length}): ` +
        availableItems
          .map((i) => `${i.name} (${i.quantity} ${i.unit || "وحدة"})`)
          .join("، ")
    );
  }
  if (unavailableItems.length > 0) {
    lines.push(
      `الأصناف غير المتوفرة حالياً (${unavailableItems.length}): ستتوفر قريباً — يمكنك إرسالها كطلب مسبق: ` +
        unavailableItems
          .map((i) => `${i.name} (${i.quantity} ${i.unit || "وحدة"})`)
          .join("، ")
    );
  }
  if (lines.length === 0) {
    lines.push(
      "لم يتم استخراج أصناف واضحة من الملف؛ يُنصح برفع صورة أوضح أو إدخال القائمة نصياً."
    );
  }

  return {
    availableItems,
    unavailableItems,
    audit,
    customerMessage: lines.join("\n"),
  };
}
