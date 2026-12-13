"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// 본문을 3줄까지 보여 주고, 넘칠 때만 "더보기"를 둔다.
export function Preview({
  recordId,
  note,
}: {
  recordId: string;
  note: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // 화면 너비가 바뀌면 줄 수도 바뀌므로 다시 잰다.
    const observer = new ResizeObserver(() => {
      setOverflows(element.scrollHeight > element.clientHeight + 1);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [note]);

  return (
    <div className="space-y-2">
      <p ref={ref} className="line-clamp-3 whitespace-pre-wrap break-words">
        {note}
      </p>
      {overflows && (
        <Link href={`/records/${recordId}`} className="underline">
          더보기
        </Link>
      )}
    </div>
  );
}
