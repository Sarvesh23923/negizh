import type { Metadata } from "next";
import { Gilda_Display, Hind_Madurai, Marcellus } from "next/font/google";
import "./globals.css";

const gilda = Gilda_Display({
  variable: "--font-gilda",
  weight: "400",
  subsets: ["latin"],
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
});

const hind = Hind_Madurai({
  variable: "--font-hind",
  weight: ["300", "400", "500", "600"],
  subsets: ["latin", "tamil"],
});

export const metadata: Metadata = {
  title: "Negizh · Hand-picked sarees",
  description:
    "A small collection of silk, handloom and occasion sarees, each one hand-picked.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${gilda.variable} ${marcellus.variable} ${hind.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
