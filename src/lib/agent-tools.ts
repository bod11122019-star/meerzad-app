import {
  formatSar,
  MADINAH_CATALOG,
  INITIAL_PURCHASE_ORDERS,
  type CatalogItem,
  type MeerzadRole,
  type PurchaseOrder,
} from '@/lib/meerzad-data';

export interface DraftPurchaseOrderItem {
  itemName: string;
  quantity: number;
  unit?: string;
  unitPriceSar?: number;
  supplierName?: string;
  notes?: string;
}

export interface DraftPurchaseOrder {
  id: string;
  createdAt: string;
  status: 'draft';
  role?: MeerzadRole;
  suggestedSupplier?: string;
  items: DraftPurchaseOrderItem[];
  estimatedTotalSar: number;
  summaryText: string;
}

export interface OfferEntry {
  itemName: string;
  supplierName: string;
  madinahZone: string;
  unitPriceSar: number;
  unit: string;
  offerLabel: string;
}

export interface PlatformSnapshot {
  role?: MeerzadRole;
  catalog?: CatalogItem[];
  purchaseOrders?: PurchaseOrder[];
  offers?: OfferEntry[];
}

const MAX_QUERY_LENGTH = 240;

/**
 * تنظيف النصوص من المحارف التحكمية والوسوم الخطرة وتحديد الطول
 */
export function sanitizePlainText(input: unknown, maxLen = MAX_QUERY_LENGTH): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '')
    .trim()
    .slice(0, maxLen);
}

export function getDefaultPlatformSnapshot(role?: MeerzadRole): PlatformSnapshot {
  return {
    role,
    catalog: MADINAH_CATALOG,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    offers: [],
  };
}

/**
 * استخراج العروض أو المزايا السعرية من الكتالوج أو اللقطة المرسلة من المنصة
 */
export function extractCatalogOffers(snapshot: PlatformSnapshot): OfferEntry[] {
  const catalog = Array.isArray(snapshot.catalog) ? snapshot.catalog : MADINAH_CATALOG;
  const offers: OfferEntry[] = [];

  if (Array.isArray(snapshot.offers)) {
    for (const o of snapshot.offers) {
      if (o && typeof o === 'object') {
        offers.push({
          itemName: sanitizePlainText(o.itemName, 120) || 'صنف مميز',
          supplierName: sanitizePlainText(o.supplierName, 100) || 'مورد المدينة',
          madinahZone: sanitizePlainText(o.madinahZone, 80) || 'المدينة المنورة',
          unitPriceSar: typeof o.unitPriceSar === 'number' ? o.unitPriceSar : 0,
          unit: sanitizePlainText(o.unit, 40) || 'وحدة',
          offerLabel: sanitizePlainText(o.offerLabel, 140) || 'عرض متاح على المنصة',
        });
      }
    }
  }

  for (const item of catalog) {
    const raw = item as unknown as Record<string, unknown>;
    const offerText =
      sanitizePlainText(
        raw.offerLabel ||
          raw.offer ||
          raw.promotion ||
          raw.discountLabel ||
          raw.badge ||
          '',
        140
      ) ||
      (typeof raw.discountPercent === 'number' && raw.discountPercent > 0
        ? `خصم ${raw.discountPercent}%`
        : '') ||
      (typeof raw.compareAtPriceSar === 'number' &&
      raw.compareAtPriceSar > item.unitPriceSar
        ? `سعر مخفض (كان ${formatSar(raw.compareAtPriceSar)})`
        : '');

    if (offerText) {
      offers.push({
        itemName: item.nameAr,
        supplierName: item.supplierName,
        madinahZone: item.madinahZone,
        unitPriceSar: item.unitPriceSar,
        unit: item.unit,
        offerLabel: offerText,
      });
    }
  }

  return offers;
}

/**
 * البحث والمقارنة في كتالوج المدينة المنورة والموردين والعروض
 */
export function searchSuppliersAndCatalog(
  snapshot: PlatformSnapshot,
  query: string
) {
  const catalog = Array.isArray(snapshot.catalog) ? snapshot.catalog : MADINAH_CATALOG;
  const offers = extractCatalogOffers(snapshot);
  const normalized = sanitizePlainText(query).toLowerCase();

  const allItemsSortedByPrice = [...catalog].sort(
    (a, b) => a.unitPriceSar - b.unitPriceSar
  );

  if (!normalized) {
    return {
      allCatalogCount: catalog.length,
      allItems: catalog,
      cheapestItems: allItemsSortedByPrice.slice(0, 6),
      matchedItems: catalog,
      lowStockItems: catalog.filter((item) => item.stockDaysLeft <= 3),
      offers,
    };
  }

  const tokens = normalized.split(/\s+/).filter((t) => t.length > 1);

  const matchedItems = catalog.filter((item) => {
    const raw = item as unknown as Record<string, unknown>;
    const haystack = [
      item.nameAr,
      item.category,
      item.supplierName,
      item.madinahZone,
      item.sku,
      item.unit,
      String(item.unitPriceSar),
      String(raw.offerLabel || raw.offer || raw.promotion || ''),
    ]
      .join(' ')
      .toLowerCase();

    return (
      haystack.includes(normalized) ||
      tokens.some((tok) => haystack.includes(tok))
    );
  });

  const matchedOffers = offers.filter((o) => {
    const hay = `${o.itemName} ${o.supplierName} ${o.madinahZone} ${o.offerLabel}`.toLowerCase();
    return hay.includes(normalized) || tokens.some((tok) => hay.includes(tok));
  });

  return {
    allCatalogCount: catalog.length,
    allItems: catalog,
    cheapestItems: [...(matchedItems.length > 0 ? matchedItems : catalog)].sort(
      (a, b) => a.unitPriceSar - b.unitPriceSar
    ),
    matchedItems: matchedItems.length > 0 ? matchedItems : catalog,
    lowStockItems: catalog.filter((item) => item.stockDaysLeft <= 3),
    offers: matchedOffers.length > 0 ? matchedOffers : offers,
  };
}

/**
 * متابعة حالة أوامر الشراء والتوصيل في المدينة المنورة
 */
export function checkPurchaseOrdersStatus(
  snapshot: PlatformSnapshot,
  filterText?: string
) {
  const orders = Array.isArray(snapshot.purchaseOrders)
    ? snapshot.purchaseOrders
    : INITIAL_PURCHASE_ORDERS;

  const normalized = sanitizePlainText(filterText || '').toLowerCase();
  if (!normalized) {
    return {
      totalCount: orders.length,
      orders,
    };
  }

  const statusArabicMap: Record<string, string[]> = {
    pending_approval: ['بانتظار', 'اعتماد', 'موافقة', 'pending'],
    dispatched: ['خرجت', 'طريق', 'توصيل', 'شحن', 'dispatched'],
    delivered: ['استلام', 'وصل', 'مكتمل', 'delivered'],
  };

  const filtered = orders.filter((order) => {
    const rawMatch = [
      order.poNumber,
      order.branchName,
      order.district,
      order.supplierName,
      order.status,
      order.etaLabel,
      order.aiNote,
    ]
      .join(' ')
      .toLowerCase()
      .includes(normalized);

    const statusKeywords = statusArabicMap[order.status] || [];
    const statusMatch = statusKeywords.some((kw) => normalized.includes(kw));

    return rawMatch || statusMatch;
  });

  return {
    totalCount: filtered.length,
    orders: filtered.length > 0 ? filtered : orders,
  };
}

/**
 * تجهيز مسودة أمر شراء آمنة مع حساب الإجمالي التقديري بالريال السعودي
 */
export function buildDraftPurchaseOrder(params: {
  items: DraftPurchaseOrderItem[];
  role?: MeerzadRole;
  suggestedSupplier?: string;
}): DraftPurchaseOrder {
  const id = `PO-MDN-DRAFT-${Date.now().toString().slice(-4)}`;
  const safeItemsInput = Array.isArray(params.items) ? params.items.slice(0, 25) : [];

  const enrichedItems = safeItemsInput.map((item) => {
    const cleanItemName = sanitizePlainText(item.itemName, 120) || 'صنف غير مسمى';
    const cleanQty =
      typeof item.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
        ? Math.min(Math.floor(item.quantity), 10000)
        : 1;
    const cleanNotes = item.notes ? sanitizePlainText(item.notes, 160) : undefined;

    const catalogMatch = MADINAH_CATALOG.find(
      (c) =>
        c.nameAr.toLowerCase().includes(cleanItemName.toLowerCase()) ||
        cleanItemName.toLowerCase().includes(c.nameAr.toLowerCase())
    );

    const unit = sanitizePlainText(item.unit || catalogMatch?.unit || 'وحدة', 40);
    const unitPriceSar =
      typeof item.unitPriceSar === 'number' &&
      Number.isFinite(item.unitPriceSar) &&
      item.unitPriceSar >= 0
        ? item.unitPriceSar
        : catalogMatch?.unitPriceSar;
    const supplierName =
      sanitizePlainText(
        item.supplierName || catalogMatch?.supplierName || params.suggestedSupplier || '',
        100
      ) || undefined;

    return {
      itemName: cleanItemName,
      quantity: cleanQty,
      unit,
      unitPriceSar,
      supplierName,
      notes: cleanNotes,
    };
  });

  const estimatedTotalSar = enrichedItems.reduce((sum, item) => {
    if (typeof item.unitPriceSar === 'number') {
      return sum + item.unitPriceSar * item.quantity;
    }
    return sum;
  }, 0);

  const supplier =
    sanitizePlainText(params.suggestedSupplier || '', 100) ||
    enrichedItems.find((i) => i.supplierName)?.supplierName ||
    'يُحدد حسب الصنف';

  const lines = enrichedItems
    .map((item, idx) => {
      const pricePart =
        typeof item.unitPriceSar === 'number'
          ? ` — سعر الوحدة: ${formatSar(item.unitPriceSar)} (الإجمالي: ${formatSar(
              item.unitPriceSar * item.quantity
            )})`
          : '';
      const notePart = item.notes ? ` — ملاحظة: ${item.notes}` : '';
      return `${idx + 1}. ${item.itemName} (${item.quantity} ${item.unit})${pricePart}${notePart}`;
    })
    .join('\n');

  const summaryText = [
    `رقم المسودة: ${id}`,
    `المورد المقترح: ${supplier}`,
    lines || 'لا توجد أصناف بعد',
    estimatedTotalSar > 0
      ? `الإجمالي التقديري: ${formatSar(estimatedTotalSar)}`
      : 'الإجمالي التقديري: بانتظار تسعير المورد',
  ].join('\n');

  return {
    id,
    createdAt: new Date().toISOString(),
    status: 'draft',
    role: params.role,
    suggestedSupplier: supplier,
    items: enrichedItems,
    estimatedTotalSar,
    summaryText,
  };
}