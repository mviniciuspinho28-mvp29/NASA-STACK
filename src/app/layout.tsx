import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/tailwind.js"></script>
      </head>
      <body className="min-h-full flex flex-col bg-[#020611] text-white">
        {children}
      </body>
    </html>
  );
}

