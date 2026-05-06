import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "投资理财教程",
    template: "%s · 投资理财教程",
  },
  description: "把投资理财教程 Markdown 渲染成可在线访问的 Web 应用。",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props;

  return (
    <html lang="zh-Hans">
      <body className="min-h-dvh bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}

