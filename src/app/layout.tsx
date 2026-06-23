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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            var theme = localStorage.getItem('nebula_accent_theme');
            if (theme) {
              var root = document.documentElement;
              var configs = {
                purple: {
                  color: '#8b5cf6',
                  rgb: '139, 92, 246',
                  grad: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
                  glow: 'rgba(139, 92, 246, 0.3)'
                },
                pink: {
                  color: '#ec4899',
                  rgb: '236, 72, 153',
                  grad: 'linear-gradient(135deg, #a855f7, #ec4899, #f43f5e)',
                  glow: 'rgba(236, 72, 153, 0.3)'
                },
                emerald: {
                  color: '#10b981',
                  rgb: '16, 185, 129',
                  grad: 'linear-gradient(135deg, #10b981, #059669, #34d399)',
                  glow: 'rgba(16, 185, 129, 0.3)'
                },
                cyan: {
                  color: '#06b6d4',
                  rgb: '6, 182, 212',
                  grad: 'linear-gradient(135deg, #06b6d4, #0891b2, #22d3ee)',
                  glow: 'rgba(6, 182, 212, 0.3)'
                }
              };
              var config = configs[theme];
              if (config) {
                root.style.setProperty('--accent-color', config.color);
                root.style.setProperty('--accent-color-rgb', config.rgb);
                root.style.setProperty('--accent-gradient', config.grad);
                root.style.setProperty('--border-color-glow', config.glow);
              }
            }
          })();
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}


