"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { hand } from "../hand-font";

export type SceneName = "record" | "choose" | "return";

// 누르기 전 → 누르기 → 화면 바뀜 → 결과. 한 바퀴 5초.
const DURATIONS = [1400, 300, 1400, 1900];
const PRESS = 1;
const CHANGED = 2;
const RESULT = 3;

const MOTION = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// 아이폰 그림. 화면 읽기 프로그램은 건너뛰고, 누를 수 없다.
export function Phone({ scene }: { scene: SceneName }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(MOTION).matches,
    () => false,
  );

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio >= 0.5),
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const playing = visible && !reduced;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setStep((step + 1) % DURATIONS.length),
      DURATIONS[step],
    );
    return () => clearTimeout(timer);
  }, [playing, step]);

  // 안 보일 때와 움직임 줄이기에서는 결과가 보이는 한 장면으로 멈춘다.
  const phase = playing ? step : RESULT;
  const Scene = SCENES[scene];

  return (
    <div ref={ref} className="phone-cut" aria-hidden="true" inert>
      <div className="phone">
        <div className="phone-glass">
          <div className="phone-screen">
            <span className="phone-island" />
            <Scene phase={phase} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Press({
  phase,
  className,
  children,
}: {
  phase: number;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`${className} mock-press`} data-press={phase === PRESS}>
      {children}
    </span>
  );
}

function MockToast({ show, children }: { show: boolean; children: string }) {
  return (
    <div className="mock-toast" data-show={show}>
      <p className="toast">{children}</p>
    </div>
  );
}

function RecordScene({ phase }: { phase: number }) {
  const saved = phase >= CHANGED;
  return (
    <>
      <p className="title">어린 왕자</p>
      <p className="badge badge-green">읽는 중</p>
      <div className="card">
        <p>무엇이든 한 줄</p>
        <p className="field">{saved ? "\u00a0" : "길들인다는 말이 남았다"}</p>
        <Press phase={phase} className="btn btn-main btn-block">
          저장
        </Press>
      </div>
      <p className="heading">남긴 기록</p>
      {saved ? (
        <div className="card mock-appear">
          <p>길들인다는 말이 남았다</p>
        </div>
      ) : (
        <p>아직 기록이 없습니다.</p>
      )}
      <MockToast show={phase === RESULT}>기록을 저장했어요</MockToast>
    </>
  );
}

function ChooseScene({ phase }: { phase: number }) {
  const chosen = phase >= CHANGED;
  return (
    <>
      <p className="title">어린 왕자</p>
      <p>
        {chosen ? "다 골랐습니다." : "자주 볼 기록을 골라 주세요. 남은 기록 1개"}
      </p>
      <div className="card">
        <p>
          길들인다는 말이 남았다.
          <br />
          시간을 들인 만큼 특별해진다.
        </p>
        {chosen ? (
          <span className="badge badge-red mock-appear">자주보기로 함</span>
        ) : (
          <div className="actions">
            <Press phase={phase} className="btn btn-main">
              자주보기
            </Press>
            <span className="btn">보관해두기</span>
          </div>
        )}
      </div>
      <MockToast show={phase === RESULT}>자주보기로 했어요</MockToast>
    </>
  );
}

function ReturnScene({ phase }: { phase: number }) {
  const open = phase >= CHANGED;
  return (
    <>
      <div className="flex justify-end">
        <span className="btn">로그아웃</span>
      </div>
      <p className="heading">다시 만난 기록</p>
      <div className={`clip ${hand.variable}`}>
        <span className="clip-tape" />
        <p className="clip-label">어린 왕자 · 2026. 11. 6.</p>
        <div className="clip-paper stack">
        <p className="note mock-note" data-open={open}>
          길들인다는 말이 남았다.
          <br />
          시간을 들인 만큼 특별해진다.
          <br />
          나에게도 그런 것이 있었나…
          <br />
          오래 쓴 만년필이 떠올랐다.
          <br />
          다음 주에는 잉크를 채워야지.
        </p>
        <Press phase={phase} className="textlink">
          {open ? "접기" : "더보기"}
        </Press>
        </div>
      </div>
      <p className="heading">읽는 중인 책</p>
      <div className="shelf">
        <span className="cover spine-4">
          <span className="heading">모모</span>
        </span>
        <span className="spine spine-2 h-40">
          <span>데미안</span>
        </span>
        <span className="spine spine-1 h-48">
          <span>월든</span>
        </span>
        <span className="spine spine-0 h-44">
          <span>노인과 바다</span>
        </span>
      </div>
    </>
  );
}

const SCENES = {
  record: RecordScene,
  choose: ChooseScene,
  return: ReturnScene,
};
