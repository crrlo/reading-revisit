import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Flash } from "./flash";
import "./globals.css";

// 본문 글꼴(Pretendard)과 손글씨 글꼴(나눔손글씨 암스테르담). 둘 다 OFL-1.1.
const body = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--font-body",
});

const hand = localFont({
  src: "../node_modules/@kfonts/nanum-handwritting-amseuteleudam/amseuteleudam.woff2",
  variable: "--font-hand",
});

export const metadata: Metadata = {
  title: "다시 만나는 구절",
  description: "읽고 남긴 것을 다시 만나는 독서 기록",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${body.variable} ${hand.variable} antialiased`}>
      <body>
        {children}
        <Suspense>
          <Flash />
        </Suspense>
      </body>
    </html>
  );
}
