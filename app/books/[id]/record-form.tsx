"use client";

import { useActionState } from "react";
import { createRecord } from "./actions";

export function RecordForm({ bookId }: { bookId: string }) {
  const [state, action, pending] = useActionState(
    createRecord.bind(null, bookId),
    { error: "", note: "" },
  );

  return (
    <form action={action} className="space-y-3">
      <label className="block space-y-1">
        <span>무엇이든 한 줄</span>
        <textarea
          name="note"
          rows={2}
          defaultValue={state.note}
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
