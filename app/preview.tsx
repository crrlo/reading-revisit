"use client";

import { useEffect, useId, useRef, useState } from "react";

// 본문을 3줄까지 보여 주고, 넘칠 때만 "더보기"를 둔다. 누르면 그 자리에서 펼친다.
export function Preview({ note }: { note: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    // 펼친 동안에는 재지 않는다. 그러지 않으면 "접기"가 사라진다.
    if (!element || open) return;

    // 화면 너비가 바뀌면 줄 수도 바뀌므로 다시 잰다.
    const measure = () =>
      setOverflows(element.scrollHeight > element.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    // 글꼴을 늦게 받으면 칸 크기는 그대로인 채 줄 수만 늘 수 있다.
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [note, open]);

  return (
    <div className="stack">
      <p id={id} ref={ref} className={open ? "note" : "note line-clamp-3"}>
        {note}
      </p>
      {overflows && (
        <button
          type="button"
          className="textlink cursor-pointer"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {open ? "접기" : "더보기"}
        </button>
      )}
    </div>
  );
}
