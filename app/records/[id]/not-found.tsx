import Link from "next/link";

export default function RecordNotFound() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <p>없는 기록입니다.</p>
      <Link href="/" className="underline">
        ← 처음으로
      </Link>
    </main>
  );
}
