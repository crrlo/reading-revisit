-- 키스크린 확인용 예시 데이터 넣기
-- 1) 아래 target_email 한 곳만 내 Google 이메일로 바꾼다.
-- 2) Supabase SQL Editor에 전체를 붙여 넣고 Run.
-- 여러 번 실행해도 같은 데이터가 두 번 생기지 않는다.
-- 책 내용을 옮긴 것이 아니라 지어낸 예시 글이다.

do $$
declare
  target_email text := '여기에_내_이메일';
  uid uuid;
  today date := (now() at time zone 'Asia/Seoul')::date;
  this_month date := date_trunc('month', today)::date;
  b1 uuid; b2 uuid; b3 uuid; b4 uuid;
begin
  select id into uid from auth.users where email = target_email;
  if uid is null then
    raise exception '이 이메일로 로그인한 계정이 없습니다. target_email을 확인해 주세요.';
  end if;

  -- 예시 데이터의 번호(id)는 정해진 규칙으로 만든다. 지우는 SQL이 이 규칙으로 찾는다.
  b1 := md5(uid::text || 'example-book-1')::uuid;
  b2 := md5(uid::text || 'example-book-2')::uuid;
  b3 := md5(uid::text || 'example-book-3')::uuid;
  b4 := md5(uid::text || 'example-book-4')::uuid;

  insert into public.books (id, user_id, title, status, read_month, rating, created_at)
  values
    (b1, uid, '어린 왕자 (예시)', 'reading', null, null, now() - interval '3 days'),
    (b2, uid, '토지 1권 (예시)', 'reading', null, null, now() - interval '10 days'),
    (b3, uid, '오만과 편견 (예시)', 'finished', this_month, 5, now() - interval '50 days'),
    (b4, uid, '데미안 (예시)', 'finished', (this_month - interval '1 month')::date, 4, now() - interval '70 days')
  on conflict (id) do nothing;

  -- decision: keep = 자주보기, pass = 보관해두기, null = 아직 안 고름
  insert into public.records
    (id, user_id, book_id, note, decision, decided_at, created_at)
  select md5(uid::text || 'example-record-' || r.n)::uuid,
         uid, r.book_id, r.note, r.decision,
         case when r.decision is null then null
              else now() - r.decided_days * interval '1 day' end,
         now() - r.written_days * interval '1 day'
  from (values
    -- 다시 만난 기록으로 나올 긴 글 (3줄이 넘어 "더보기"가 보인다)
    (1, b3, E'처음에는 두 사람이 서로를 다 안다고 믿는 모습이 답답했다.\n그런데 읽다 보니 나도 첫인상 하나로 사람을 정해 버린 적이 많았다.\n편지를 읽는 장면에서 오래 멈췄다. 마음을 바꾸는 데에는 용기가 든다.\n다음에 누군가가 미워지면 이 장면을 먼저 떠올려 보기로 했다.\n친구에게도 권하고 싶다.', 'keep', 40, 45),
    (2, b3, E'웃으며 읽다가 문득 내 이야기 같아서 멈춘 대목이 많았다.', 'pass', 40, 44),
    (3, b3, E'마지막 장을 덮고 나니 첫 장을 다시 읽고 싶어졌다.', null, 0, 43),
    (4, b4, E'혼자라고 느끼던 때에 읽었으면 더 좋았을 것 같다.', 'keep', 20, 65),
    (5, b4, E'줄거리: 한 아이가 자기 안의 두 세계를 알아 가는 이야기.\n느낀 점: 어렵지만 밑줄을 긋게 된다.', 'keep', 2, 64),
    (6, b1, E'어른이 되면 숫자부터 묻는다는 생각에 뜨끔했다.', null, 0, 2),
    (7, b1, E'오늘은 열 쪽만 읽었다.\n그래도 좋았다.', null, 0, 1)
  ) as r(n, book_id, note, decision, decided_days, written_days)
  on conflict (id) do nothing;

  -- 오늘의 "다시 만난 기록"을 긴 글로 정한다. 이미 오늘 것이 있으면 바꾼다.
  insert into public.daily_returns (user_id, record_id, day)
  values (uid, md5(uid::text || 'example-record-1')::uuid, today)
  on conflict (user_id, day) do update set record_id = excluded.record_id;

  raise notice '예시 데이터를 넣었습니다.';
end $$;

-- 확인: 책 4권, 기록 7개
select b.title, b.status, count(r.id) as records
from public.books b
left join public.records r on r.book_id = b.id
where b.title like '% (예시)'
group by b.id, b.title, b.status
order by b.status, b.title;
