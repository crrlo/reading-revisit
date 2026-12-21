"use client";

import { useRef, useState } from "react";
import { Preview } from "./preview";

export type ReturnedCard = {
  id: string;
  title: string;
  date: string;
  note: string;
};

// 겹쳐 놓은 종이. 맨 위가 오늘의 기록이고, 넘기면 다른 자주보기 기록이 나온다.
export function ReturnedCards({ cards }: { cards: ReturnedCard[] }) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const many = cards.length > 1;
  const current = index % cards.length;
  const card = cards[current];

  const move = (step: number) =>
    setIndex((current + step + cards.length) % cards.length);

  return (
    <div className="stack">
      <div
        className="clip-stack"
        onTouchStart={(event) => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (!many || touchX.current === null) return;
          const moved = event.changedTouches[0].clientX - touchX.current;
          if (Math.abs(moved) > 48) move(moved < 0 ? 1 : -1);
        }}
      >
        {/* 뒤에 겹친 종이. 다른 기록이 있을 때만 보인다. */}
        {cards.slice(1, 3).map((under, i) => (
          <span key={under.id} className={`clip-under clip-under-${i}`} aria-hidden="true">
            <span className="clip-paper" />
          </span>
        ))}

        <article key={card.id} className="clip">
          <span className="clip-tape" aria-hidden="true" />
          <p className="clip-label">
            {card.title} · {card.date}
          </p>
          <div className="clip-paper">
            <Preview note={card.note} />
          </div>
        </article>
      </div>

      {many && (
        <div className="between">
          <button type="button" className="btn" onClick={() => move(-1)}>
            이전
          </button>
          <span className="small" role="status">
            {current + 1} / {cards.length}
          </span>
          <button type="button" className="btn" onClick={() => move(1)}>
            다음
          </button>
        </div>
      )}
    </div>
  );
}
