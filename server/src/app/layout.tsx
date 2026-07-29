import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "妙记 API",
  description: "妙记小程序后端服务",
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
