"use client";

import { useEffect, useState } from "react";

const MESSAGES: Record<string, string> = {
  record: "기록을 저장했어요",
  book: "책을 저장했어요",
  finish: "읽은 책으로 저장했어요",
  keep: "자주보기로 했어요",
  pass: "보관해뒀어요",
};

// 화면 아래 토스트. 3초 뒤 사라진다.
export function Toast({ value }: { value: string | null }) {
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!value) return;
    // 새로고침해도 다시 뜨지 않게 지운다.
    document.cookie = "flash=; max-age=0; path=/";
    const timer = setTimeout(() => setDone(value), 3000);
    return () => clearTimeout(timer);
  }, [value]);

  const message =
    value && value !== done ? MESSAGES[value.split(".")[0]] : undefined;

  return (
    <div role="status" className="toast-area">
      {message && <p className="toast">{message}</p>}
    </div>
  );
}
