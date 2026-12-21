"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import sitting from "./landing/sitting-back.webp";
import { Star } from "./star";

export type ShelfBook = {
  id: string;
  title: string;
  read_month?: string | null;
  rating?: number | null;
};

// 책마다 색과 높이를 id에서 정한다. 새로고침해도 같다.
function look(id: string) {
  const n = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return {
    color: `spine-${n % 5}`,
    height: 160 + (n % 4) * 16,
  };
}

// 책등이 꽂힌 선반. 책등을 누르면 그 책이 돌아서며 표지가 보인다.
export function Shelf({
  books,
  initialId,
  mascot = false,
}: {
  books: ShelfBook[];
  initialId?: string;
  mascot?: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const cover = useRef<HTMLAnchorElement>(null);
  const openId = books.some((book) => book.id === picked) ? picked : initialId;
  const open = books.find((book) => book.id === openId);

  // 직접 고른 때에만 표지로 초점을 옮긴다.
  useEffect(() => {
    if (!picked) return;
    cover.current?.focus({ preventScroll: true });
    cover.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [picked]);

  return (
    <div className="stack">
      <ul className="shelf">
        {books.map((book, index) => {
          const { color, height } = look(book.id);
          // 다섯 권마다 한 권은 살짝 기대어 놓는다.
          const tilted = index % 5 === 3;
          if (book.id !== openId) {
            return (
              <li key={book.id}>
                <button
                  type="button"
                  className={`spine ${color}`}
                  style={{ height }}
                  data-tilted={tilted}
                  aria-label={`${book.title} 표지 보기`}
                  onClick={() => setPicked(book.id)}
                >
                  <span>{book.title}</span>
                </button>
              </li>
            );
          }
          return (
            <li key={book.id}>
              <Link
                ref={cover}
                href={`/books/${book.id}`}
                className={`cover ${color}`}
              >
                <span className="heading cover-title">{book.title}</span>
                {book.read_month && (
                  <span className="stack">
                    <span className="meta">
                      <span>{shortMonth(book.read_month)}</span>
                      <span>
                        <Star />
                        {book.rating}
                      </span>
                    </span>
                    <span className="btn">책 보기</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
        {mascot && (
          <li className="shelf-mascot" aria-hidden="true">
            <Image src={sitting} alt="" />
          </li>
        )}
      </ul>

      {/* 읽는 중인 책은 고른 책에 바로 기록한다. */}
      {open && !open.read_month && (
        <Link
          href={`/books/${open.id}`}
          className="btn justify-self-center"
          aria-label={`${open.title}에 기록 남기기`}
        >
          기록 남기기
        </Link>
      )}
    </div>
  );
}

// "2026-12-01" → "26년도 12월"
function shortMonth(value: string) {
  const [year, month] = value.split("-");
  return `${year.slice(2)}년도 ${Number(month)}월`;
}
