"use client";

import { useActionState } from "react";
import { finishBook } from "./actions";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const RATINGS = [1, 2, 3, 4, 5];

export function FinishForm({
  bookId,
  years,
}: {
  bookId: string;
  years: number[];
}) {
  const [state, action, pending] = useActionState(
    finishBook.bind(null, bookId),
    { error: "", year: "", month: "", rating: "" },
  );

  return (
    <details className="rounded border px-3 py-2">
      <summary className="cursor-pointer font-bold">다 읽었어요</summary>

      <form action={action} className="space-y-3 pt-3">
        {/* 저장에 실패해도 고른 값이 남도록, 값이 바뀌면 다시 그린다. */}
        <div
          key={`${state.year}-${state.month}-${state.rating}`}
          className="space-y-3"
        >
          <fieldset className="flex items-center gap-2">
            <legend className="mb-1">읽은 달</legend>
            <select
              name="year"
              aria-label="연도"
              defaultValue={state.year}
              className="rounded border px-2 py-1"
            >
              <option value="">연도</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}년
                </option>
              ))}
            </select>
            <select
              name="month"
              aria-label="월"
              defaultValue={state.month}
              className="rounded border px-2 py-1"
            >
              <option value="">월</option>
              {MONTHS.map((month) => (
                <option key={month} value={month}>
                  {month}월
                </option>
              ))}
            </select>
          </fieldset>

          <fieldset className="flex items-center gap-4">
            <legend className="mb-1">별점</legend>
            {RATINGS.map((rating) => (
              <label key={rating} className="flex items-center gap-1">
                <input
                  type="radio"
                  name="rating"
                  value={rating}
                  defaultChecked={state.rating === String(rating)}
                />
                ★{rating}
              </label>
            ))}
          </fieldset>
        </div>

        {state.error && (
          <p role="alert" className="text-red-600">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded border px-4 py-2 disabled:opacity-50"
        >
          {pending ? "저장하는 중…" : "저장"}
        </button>
      </form>
    </details>
  );
}
