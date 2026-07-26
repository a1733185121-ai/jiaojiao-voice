import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "椒椒嘴替",
  applicationName: "椒椒嘴替",
  description: "选择一句有趣的回应和喜欢的声音，让可爱小辣椒精灵椒椒替你轻松开口。",
  openGraph: {
    title: "椒椒嘴替",
    description: "挑一句、选个声音，让椒椒替你轻松开口。",
    type: "website",
  },
  appleWebApp: {
    title: "椒椒嘴替",
    capable: true,
  },
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
