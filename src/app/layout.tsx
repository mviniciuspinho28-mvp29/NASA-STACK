import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "NASA STACK BRASIL 2026 (MVP29-PROD-002) | MVP29 Inovação • MVP HOLDING",
  description:
    "Aplicação exclusiva do Produto #02 (MVP29-PROD-002) da MVP29 — Inovação e Tecnologia. Proprietária Intelectual e Criadora: MVP HOLDING (Marcus Vinicius Mattos de Pinho).",
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-[#020611] text-white font-sans">
        <Script src="/tailwind.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}



