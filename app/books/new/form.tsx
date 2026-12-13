"use client";

import { useActionState } from "react";
import { createBook } from "./actions";

export function NewBookForm() {
  const [state, action, pending] = useActionState(createBook, {
    error: "",
    title: "",
  });

  return (
    <form action={action} className="space-y-3">
      <label className="block space-y-1">
        <span>책 이름</span>
        <input
          type="text"
          name="title"
          defaultValue={state.title}
          className="block w-full rounded border px-3 py-2"
        />
      </label>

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
  );
}
