// 불러오는 중: 실제 화면처럼 카드 모양을 보여 준다.
export function LoadingCards() {
  return (
    <div className="stack" aria-busy="true">
      <p className="card small">불러오는 중…</p>
      <div className="row" aria-hidden="true">
        &nbsp;
      </div>
      <div className="row" aria-hidden="true">
        &nbsp;
      </div>
    </div>
  );
}
