import Link from "next/link";

// "없는 화면" 공통 모양
export function Missing({ title }: { title: string }) {
  return (
    <main className="page">
      <div className="wrap">
        <Link href="/" className="textlink">
          ← 처음으로
        </Link>
        <h1 className="title">{title}</h1>
        <p className="card">주소가 바뀌었거나, 볼 수 없는 내용입니다.</p>
      </div>
    </main>
  );
}
