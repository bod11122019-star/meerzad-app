import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import MeerzadAgentWidget from "@/components/MeerzadAgentWidget";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "MEERZAD | منصة الإمداد والمشتريات الذكية لقطاع الهوريكا — المدينة المنورة",
  description:
    "منصة B2B ذكية لإدارة المشتريات والمخزون وأوامر التوصيل للمقاهي والمطاعم والمنشآت الضيافية في المدينة المنورة.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${cairo.variable} font-sans antialiased bg-[#f8f7f4] text-slate-900 selection:bg-orange-500/20 selection:text-orange-950`}
      >
        {children}
        <MeerzadAgentWidget />
      </body>
    </html>
  );
}
