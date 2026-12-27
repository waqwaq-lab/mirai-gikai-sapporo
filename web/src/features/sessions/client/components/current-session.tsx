"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import type { Session } from "@/features/bills/shared/types";
import { formatDateWithDots, todayInJapan } from "@/lib/utils/date";

const DAY = 86_400_000;
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/**
 * 今日の市議会。静的なページなので、作った日ではなく見た日の日付で決める。
 * 最初の表示は initialToday(作った日)で、読み込んだあとに今日へ置き換わる。
 */
export function CurrentSession({
  sessions,
  initialToday,
}: {
  sessions: Session[];
  initialToday: string;
}) {
  const [today, setToday] = useState(initialToday);
  useEffect(() => setToday(todayInJapan()), []);

  const current = sessions.find((s) => s.start <= today && today <= s.end);
  const next = sessions.findLast((s) => s.start > today);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-mirai-border bg-white px-5 py-5">
      <p className="flex flex-wrap items-center gap-2">
        <span
          className={`size-2 rounded-full ${current ? "bg-mirai-brand-teal" : "bg-mirai-border-light"}`}
          aria-hidden
        />
        <span className="text-xl font-bold">本日の市議会は</span>
        <span
          className={`rounded-full px-3.5 py-1 text-[15px] font-bold ${current ? "bg-mirai-gradient" : "bg-mirai-surface-muted"}`}
        >
          {current ? "会期中" : "閉会中"}
        </span>
      </p>
      {current && (
        <div className="flex flex-col gap-2">
          <p className="flex justify-between text-[15px] font-bold">
            <span>{current.name}</span>
            <span>閉会まで {daysBetween(today, current.end)}日</span>
          </p>
          <Progress
            value={
              (daysBetween(current.start, today) /
                Math.max(1, daysBetween(current.start, current.end))) *
              100
            }
            aria-label="会期の進み具合"
          />
          <Period session={current} />
        </div>
      )}
      {next && (
        <p
          className={`flex flex-wrap items-baseline gap-x-3 ${current ? "border-t border-mirai-border pt-3" : ""}`}
        >
          <span className="text-[15px] font-bold">次は{next.name}(予定)</span>
          <Period session={next} />
        </p>
      )}
    </div>
  );
}

function Period({ session }: { session: Session }) {
  return (
    <span className="text-sm font-bold text-mirai-text-secondary">
      {formatDateWithDots(session.start)} - {formatDateWithDots(session.end)}
    </span>
  );
}
