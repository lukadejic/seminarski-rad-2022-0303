import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UvozHub",
  description: "Platforma za saradnju uvoznika i dobavljaca",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr">
      <body>{children}</body>
    </html>
  );
}
