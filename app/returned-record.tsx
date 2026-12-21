import { requireUser } from "@/lib/auth";
import { hand } from "./hand-font";
import { ReturnedCards, type ReturnedCard } from "./returned-cards";

type Supabase = Awaited<ReturnType<typeof requireUser>>["supabase"];

const WAIT_DAYS = 7;

// 이 시각 전에 고른 기록만 다시 만난다.
const cutoffTime = () =>
  new Date(Date.now() - WAIT_DAYS * 24 * 60 * 60 * 1000).toISOString();

// 오늘(한국 시간) 보여 줄 기록의 id. 없으면 골라서 저장한다.
async function todaysRecordId(supabase: Supabase, userId: string) {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(new Date());

  const findToday = async (columns = "record_id") => {
    const { data, error } = await supabase
      .from("daily_returns")
      .select(columns)
      .eq("day", day)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as { record_id: string } | null)?.record_id;
  };

  const picked = await findToday();
  if (picked) return picked;

  // 후보: 간직한 지 7일이 지난 기록
  const { data: candidates, error } = await supabase
    .from("records")
    .select("id, decided_at, daily_returns(day)")
    .eq("decision", "keep")
    .lte("decided_at", cutoffTime());
  if (error) throw new Error(error.message);

  // 한 번도 안 돌아온 것, 그다음 돌아온 지 가장 오래된 것부터
  const lastDay = (record: (typeof candidates)[number]) =>
    record.daily_returns
      .map((row) => row.day as string)
      .sort()
      .at(-1) ?? "";
  const [next] = candidates.sort(
    (a, b) =>
      lastDay(a).localeCompare(lastDay(b)) ||
      a.decided_at.localeCompare(b.decided_at),
  );
  if (!next) return undefined;

  // 같은 때에 두 번 열어도 하루에 하나만 남는다.
  const { data: saved, error: saveError } = await supabase
    .from("daily_returns")
    .upsert(
      { user_id: userId, record_id: next.id, day },
      { onConflict: "user_id,day", ignoreDuplicates: true },
    )
    .select("record_id");
  if (saveError) throw new Error(saveError.message);

  // 그 사이 다른 화면이 먼저 저장했으면 그것을 읽는다. 화면을 그리는 동안
  // 똑같은 조회는 앞의 결과를 다시 쓰므로, 고르는 칸을 달리해 새로 조회한다.
  return saved[0]?.record_id ?? findToday("record_id, day");
}

// 오늘의 기록을 맨 앞에 두고, 그 뒤에 다른 자주보기 기록(7일 지난 것)을 둔다.
async function loadReturned(
  supabase: Supabase,
  userId: string,
): Promise<ReturnedCard[]> {
  const todayId = await todaysRecordId(supabase, userId);
  if (!todayId) return [];

  const { data: records, error } = await supabase
    .from("records")
    .select("id, note, created_at, books(title)")
    .or(`id.eq.${todayId},and(decision.eq.keep,decided_at.lte.${cutoffTime()})`)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return records
    .sort((a, b) => Number(b.id === todayId) - Number(a.id === todayId))
    .map((record) => ({
      id: record.id,
      note: record.note,
      title: (record.books as unknown as { title: string }).title,
      date: new Date(record.created_at).toLocaleDateString("ko-KR", {
        timeZone: "Asia/Seoul",
      }),
    }));
}

export async function ReturnedRecord({
  supabase,
  userId,
}: {
  supabase: Supabase;
  userId: string;
}) {
  const records = await loadReturned(supabase, userId).catch((error) => {
    console.error("ReturnedRecord", error.message);
    return undefined;
  });

  return (
    <section className="stack">
      <h2 className="heading">다시 만난 기록</h2>
      {records === undefined ? (
        <p role="alert" className="error">
          다시 만날 기록을 불러오지 못했습니다.
        </p>
      ) : records.length === 0 ? (
        <div className="stack">
          <p>아직 다시 만날 기록이 없습니다.</p>
          <p className="small">
            다 읽은 책에서 ‘자주보기’를 고르면, 7일 뒤부터 하루에 하나씩 여기에
            나타납니다.
          </p>
        </div>
      ) : (
        <div className={hand.variable}>
          <ReturnedCards cards={records} />
        </div>
      )}
    </section>
  );
}
