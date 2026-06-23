import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nebula Social — Share your universe",
  description: "A premium, decentralized-feeling microblogging application built on Next.js, SQLite, and glassmorphic designs.",
  keywords: ["social media", "microblogging", "nextjs", "sqlite", "glassmorphism"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

