"use client";

import { useActionState } from "react";
import { createBook } from "./actions";

export function NewBookForm() {
  const [state, action, pending] = useActionState(createBook, {
    error: "",
    title: "",
  });

  return (
    <form action={action} className="card">
      <label className="stack">
        <span>책 이름</span>
        <input
          type="text"
          name="title"
          defaultValue={state.title}
          className="field"
          aria-invalid={state.error ? true : undefined}
        />
      </label>

      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn btn-main btn-block"
      >
        {pending ? "저장하는 중…" : "저장"}
      </button>
    </form>
  );
}
