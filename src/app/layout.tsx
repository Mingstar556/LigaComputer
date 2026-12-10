import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";

export const metadata: Metadata = {
  title: "Liga computer — Hardware, PC & IT Store Cambodia",
  description:
    "Shop PCs, GPUs, computer parts, printers, networking gear, accessories, and software licenses in Cambodia with KHQR & Phnom Penh COD.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#07070a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="min-h-[100dvh] antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
