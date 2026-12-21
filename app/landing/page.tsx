import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Phone } from "./phone";
import together from "./reading-together.webp";
import sitting from "./sitting-back.webp";

// 로그인하지 않은 사람에게 / 주소로 보여 주는 랜딩(proxy.ts).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// docs/slices.md의 핵심 흐름: ① 기록한다 → ② 고른다 → ③ 다시 만난다
const FEATURES = [
  {
    scene: "record",
    who: "읽는 중인 사람",
    title: "한 줄이면 남길 수 있어요",
    lines: ["구절이 없어도 괜찮아요.", "느낀 점 한 줄이면 돼요."],
  },
  {
    scene: "choose",
    who: "방금 다 읽은 사람",
    title: "간직할 것만 직접 골라요",
    lines: ["남긴 기록을 다시 읽어 보고", "자주 볼 것만 골라 두세요."],
  },
  {
    scene: "return",
    who: "책을 덮고 한참 지난 사람",
    title: "찾지 않아도 다시 만나요",
    lines: ["고른 날에서 7일이 지나면", "들어올 때 하루 하나씩 보여요."],
  },
] as const;

export default function LandingPage() {
  return (
    <main className="page">
      <div className="wrap landing">
        <header className="stack justify-items-center text-center">
          <Image src={together} alt="" priority className="art" />
          <p className="heading">다시 만나는 구절</p>
          <h1 className="headline">남긴 구절을 다시 만나게 해 드려요</h1>
          <p className="heading">종이책에 밑줄 긋고 옮겨 적는 사람에게</p>
          <p>
            남긴 기록 중 간직할 것을 고르면,{" "}
            <br className="hidden sm:inline" />
            나중에 들어왔을 때 보여 드려요.
          </p>
          <Start />
        </header>

        {FEATURES.map((feature) => (
          <section key={feature.scene} className="feature">
            <div className="stack">
              <p className="badge badge-plain">{feature.who}</p>
              <h2 className="title">{feature.title}</h2>
              <p>
                {feature.lines[0]}
                <br />
                {feature.lines[1]}
              </p>
            </div>
            <Phone scene={feature.scene} />
          </section>
        ))}

        <footer className="stack justify-items-center text-center">
          <Image src={sitting} alt="" className="art" />
          <p className="heading">읽은 것을 다시 만나 보세요</p>
          <Start />
        </footer>
      </div>
    </main>
  );
}

function Start() {
  return (
    <Link href="/login" className="btn btn-main btn-block">
      시작하기
    </Link>
  );
}
