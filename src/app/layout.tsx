import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-arabic";
import "./globals.css";
const title = "AMAROV007-AI | دليل أدوات الذكاء الاصطناعي";
const description =
  "دليل عربي مستقل لاكتشاف أدوات الذكاء الاصطناعي ومقارنة أسعارها وقدراتها ودعمها للعربية.";
export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    siteName: "AMAROV007-AI",
    title,
    description,
    locale: "ar_AR",
    type: "website",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
