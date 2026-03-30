import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hardal OG Generator",
  description: "Generate branded Open Graph images in bulk for Hardal blog posts"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
