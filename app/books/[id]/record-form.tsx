"use client";

import { useActionState } from "react";
import { createRecord } from "./actions";

export function RecordForm({ bookId }: { bookId: string }) {
  const [state, action, pending] = useActionState(
    createRecord.bind(null, bookId),
    { error: "", note: "" },
  );

  return (
    <form action={action} className="card">
      <label className="stack">
        <span>무엇이든 한 줄</span>
        <textarea
          name="note"
          rows={2}
          defaultValue={state.note}
          className="field"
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
