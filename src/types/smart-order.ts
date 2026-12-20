export interface SmartOrderResponse {
  orderType: "direct_list" | "catering_calculator";
  mealsCount?: number;
  summary: string;
  items: {
    searchQuery: string;
    category: "catering_bulk" | "cafe_specialty" | "packaging" | "general";
    quantity: number;
    unit: "كيلو" | "شوال" | "كرتون" | "باليت" | "علبة" | "لتر";
    notes?: string;
  }[];
  missingInfoQuestions?: string[];
}
