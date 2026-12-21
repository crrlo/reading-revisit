"use client";

import { useFormStatus } from "react-dom";

export function ChooseButtons() {
  const { pending, data } = useFormStatus();
  const chosen = data?.get("decision");

  return (
    <>
      <button
        type="submit"
        name="decision"
        value="keep"
        disabled={pending}
        className="btn btn-main"
      >
        {chosen === "keep" ? "저장하는 중…" : "자주보기"}
      </button>
      <button
        type="submit"
        name="decision"
        value="pass"
        disabled={pending}
        className="btn"
      >
        {chosen === "pass" ? "저장하는 중…" : "보관해두기"}
      </button>
    </>
  );
}
