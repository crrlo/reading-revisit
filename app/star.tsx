// 모서리가 둥근 별. 같은 색의 굵은 선을 둥글게 이어서 꼭지를 둥글린다.
export function Star() {
  return (
    <svg className="star" viewBox="0 0 24 24" aria-label="별점" role="img">
      <path d="M12 4l2.35 4.76 5.26.77-3.8 3.71.9 5.23L12 16l-4.71 2.47.9-5.23-3.8-3.71 5.26-.77z" />
    </svg>
  );
}
