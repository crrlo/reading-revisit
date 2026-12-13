import Link from "next/link";
import { NewBookForm } from "./form";

export default function NewBookPage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <Link href="/" className="underline">
        ← 처음으로
      </Link>
      <h1 className="text-2xl font-bold">읽기 시작한 책</h1>
      <NewBookForm />
    </main>
  );
}
