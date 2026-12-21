import Link from "next/link";

export default function RecordNotFound() {
  return (
    <main className="page">
      <div className="wrap">
      <p>없는 기록입니다.</p>
      <Link href="/" className="textlink">
        ← 처음으로
      </Link>
      </div>
    </main>
  );
}
