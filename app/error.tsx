"use client";

import Link from "next/link";
import { useEffect } from "react";

// 서버에서 읽기가 실패했을 때. 자세한 내용은 화면에 보여 주지 않는다.
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page">
      <div className="wrap">
        <Link href="/" className="textlink">
          ← 처음으로
        </Link>
        <h1 className="title">불러오지 못했어요</h1>
        <div className="card">
          <p role="alert">
            잠시 문제가 생겼습니다. 적어 둔 기록은 그대로 있습니다.
          </p>
          <button type="button" className="btn btn-main btn-block" onClick={() => retry()}>
            다시 시도
          </button>
        </div>
      </div>
    </main>
  );
}
