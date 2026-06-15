import type { Metadata } from "next";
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

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://hamjatal.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "라이딩클럽 매니저",
    template: "%s | 라이딩클럽 매니저",
  },
  description: "자전거 클럽 회원 관리, 라이딩 일정, 공지, 채팅, 회비와 장부를 한곳에서 관리하는 통합 운영 앱입니다.",
  openGraph: {
    type: "website",
    siteName: "라이딩클럽 매니저",
    title: "라이딩클럽 매니저",
    description: "자전거 클럽 운영을 앱 하나로 정리하세요.",
    url: siteUrl,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "라이딩클럽 매니저",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "라이딩클럽 매니저",
    description: "자전거 클럽 운영을 앱 하나로 정리하세요.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
