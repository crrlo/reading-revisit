import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { Flash } from "./flash";
import "./globals.css";

// Pretendard (OFL-1.1) 하나만 쓴다.
const body = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--font-body",
});

const TITLE = "다시 만나는 구절";
const DESCRIPTION =
  "종이책에 밑줄 긋고 옮겨 적는 사람을 위한 독서 기록. 간직할 것을 고르면 나중에 다시 만나게 해 줍니다.";

export const metadata: Metadata = {
  metadataBase: new URL("https://reading-revisit.vercel.app"),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: TITLE,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${body.variable} antialiased`}>
      <body>
        {children}
        <Suspense>
          <Flash />
        </Suspense>
      </body>
    </html>
  );
}
