import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "TinyTools — 小工具集合",
  description: "A collection of handy browser-based tools / 实用小工具集合",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased bg-gradient-to-b from-blue-50/80 to-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
