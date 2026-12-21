import localFont from "next/font/local";

// 나눔손글씨 암스테르담(OFL-1.1). 오려 붙인 종이 카드에만 쓴다.
// 파일이 커서(2.6MB) 미리 받지 않고, 쓰는 화면에서만 받는다.
export const hand = localFont({
  src: "../node_modules/@kfonts/nanum-handwritting-amseuteleudam/amseuteleudam.woff2",
  variable: "--font-hand",
  preload: false,
});
