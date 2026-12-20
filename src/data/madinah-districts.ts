export type MadinahSector =
  | "المركزية والمحيط"
  | "الجنوب والشرق"
  | "الشمال والغرب"
  | "المحاور والإعاشة";

export interface MadinahDistrict {
  id: string;
  name: string;
  sector: MadinahSector;
  etaMinutes: number;
  coldChainAvailable: boolean;
}

export const MADINAH_DISTRICTS: MadinahDistrict[] = [
  // المركزية والمحيط
  { id: "markazia", name: "المنطقة المركزية", sector: "المركزية والمحيط", etaMinutes: 35, coldChainAvailable: true },
  { id: "sultanah", name: "طريق سلطانة", sector: "المركزية والمحيط", etaMinutes: 40, coldChainAvailable: true },
  { id: "qibaa", name: "قباء", sector: "المركزية والمحيط", etaMinutes: 40, coldChainAvailable: true },
  { id: "banidhafar", name: "بني ظفر", sector: "المركزية والمحيط", etaMinutes: 45, coldChainAvailable: true },
  { id: "sadiqiyah", name: "الصادقية", sector: "المركزية والمحيط", etaMinutes: 45, coldChainAvailable: true },
  { id: "difa", name: "الدفاع", sector: "المركزية والمحيط", etaMinutes: 45, coldChainAvailable: true },

  // الجنوب والشرق
  { id: "awali", name: "العوالي", sector: "الجنوب والشرق", etaMinutes: 45, coldChainAvailable: true },
  { id: "harra-sharq", name: "الحرة الشرقية", sector: "الجنوب والشرق", etaMinutes: 45, coldChainAvailable: true },
  { id: "shuran", name: "شوران", sector: "الجنوب والشرق", etaMinutes: 50, coldChainAvailable: true },
  { id: "iskaan", name: "الإسكان", sector: "الجنوب والشرق", etaMinutes: 55, coldChainAvailable: true },
  { id: "qurban", name: "قربان", sector: "الجنوب والشرق", etaMinutes: 50, coldChainAvailable: true },
  { id: "hijra", name: "الهجرة", sector: "الجنوب والشرق", etaMinutes: 55, coldChainAvailable: true },

  // الشمال والغرب
  { id: "uhud", name: "جبل أحد / سيد الشهداء", sector: "الشمال والغرب", etaMinutes: 45, coldChainAvailable: true },
  { id: "khalidiyah", name: "الخالدية", sector: "الشمال والغرب", etaMinutes: 45, coldChainAvailable: true },
  { id: "harra-gharb", name: "الحرة الغربية", sector: "الشمال والغرب", etaMinutes: 45, coldChainAvailable: true },
  { id: "mabouth", name: "المبعوث", sector: "الشمال والغرب", etaMinutes: 50, coldChainAvailable: true },
  { id: "nakheel", name: "النخيل", sector: "الشمال والغرب", etaMinutes: 55, coldChainAvailable: true },
  { id: "ranuna", name: "رانوناء", sector: "الشمال والغرب", etaMinutes: 50, coldChainAvailable: true },

  // المحاور والإعاشة
  { id: "king-abdullah", name: "طريق الملك عبدالله", sector: "المحاور والإعاشة", etaMinutes: 40, coldChainAvailable: true },
  { id: "prince-mohammed", name: "طريق الأمير محمد بن عبدالعزيز", sector: "المحاور والإعاشة", etaMinutes: 40, coldChainAvailable: true },
  { id: "yanbu-road", name: "طريق ينبع السريع", sector: "المحاور والإعاشة", etaMinutes: 60, coldChainAvailable: true },
  { id: "tabuk-road", name: "طريق تبوك", sector: "المحاور والإعاشة", etaMinutes: 60, coldChainAvailable: true },
  { id: "airport-road", name: "طريق المطار", sector: "المحاور والإعاشة", etaMinutes: 50, coldChainAvailable: true },
  { id: "aziziyah", name: "العزيزية", sector: "المحاور والإعاشة", etaMinutes: 50, coldChainAvailable: true },
];
