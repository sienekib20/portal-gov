import { AppShell } from "@/components/layout/AppShell";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Doc — gov.ao",
  description:
    "Interface moderna do portal de documentos, sites e fluxos de trabalho.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className={`${inter.variable} h-full overflow-hidden`}>
      <body className={`${inter.className} h-full overflow-hidden antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
