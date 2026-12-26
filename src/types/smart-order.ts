export type AvailabilityStatus = "available" | "coming_soon";

export type SmartOrderCategory =
  | "catering_bulk"
  | "cafe_specialty"
  | "packaging"
  | "general";

export type SmartOrderUnit =
  | "كيلو"
  | "شوال"
  | "كرتون"
  | "باليت"
  | "علبة"
  | "لتر";

export interface SmartOrderItem {
  searchQuery: string;
  category: SmartOrderCategory;
  quantity: number;
  unit: SmartOrderUnit;
  price?: number;
  notes?: string;
}

export interface ExtractedInvoiceItem {
  name: string;
  normalizedName?: string;
  quantity: number;
  unit?: string;
  invoiceUnitPrice?: number;
  invoiceTotalPrice?: number;
  notes?: string;
}

export interface MatchedOrderItem extends ExtractedInvoiceItem {
  status: AvailabilityStatus;
  catalogProductId?: string;
  catalogName?: string;
  catalogPrice?: number;
  canPreorder: boolean;
  availabilityMessage: string;
}

export interface AuditFinding {
  severity: "info" | "warning" | "error";
  code:
    | "price_mismatch"
    | "missing_price"
    | "vat_check"
    | "illegible_item"
    | "out_of_catalog";
  message: string;
  itemName?: string;
}

export interface SmartOrderAuditReport {
  checkedItemsCount: number;
  availableCount: number;
  comingSoonCount: number;
  invoiceSubtotal?: number;
  calculatedSubtotal?: number;
  vatRate?: number;
  findings: AuditFinding[];
}

export interface SmartOrderResponse {
  orderType: "direct_list" | "catering_calculator";
  mealsCount?: number;
  summary: string;
  items: SmartOrderItem[];
  missingInfoQuestions?: string[];
  extractedItems?: ExtractedInvoiceItem[];
  availableItems?: MatchedOrderItem[];
  unavailableItems?: MatchedOrderItem[];
  audit?: SmartOrderAuditReport;
  customerMessage?: string;
  warnings?: string[];
  sourceType?: "image" | "pdf" | "docx" | "text";
}
