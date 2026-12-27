"use client";

import { ArrowUpRight, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { formatMonthDay, todayInJapan } from "@/lib/utils/date";
import type { PublicComment } from "./issues";

/**
 * 募集中の案だけを、締め切りの早い順に返す。静的なページなので、見た日の日付で決める。
 * 最初の表示は initialToday(作った日)で、読み込んだあとに今日へ置き換わる。
 */
function useOpenComments(comments: PublicComment[], initialToday: string) {
  const [today, setToday] = useState(initialToday);
  useEffect(() => setToday(todayInJapan()), []);
  return comments
    .filter(({ until }) => today <= until)
    .sort((a, b) => a.until.localeCompare(b.until));
}

type Props = { comments?: PublicComment[]; initialToday: string };

/** 一覧のカードに付ける印 */
export function CommentBadge({ comments = [], initialToday }: Props) {
  const [first] = useOpenComments(comments, initialToday);
  if (!first) return null;
  return (
    <span className="flex w-fit items-center gap-1 rounded-md bg-primary-accent px-2 py-0.5 text-xs font-bold text-white">
      <MessageSquare className="size-3.5" aria-hidden />
      意見を募集中 {formatMonthDay(first.until)}まで
    </span>
  );
}

/** 課題のページに出す案内。公式の募集ページへ進める */
export function CommentNotice({ comments = [], initialToday }: Props) {
  const open = useOpenComments(comments, initialToday);
  return open.map((comment) => (
    <div
      key={comment.url}
      className="mt-4 rounded-lg border-2 border-primary-accent bg-white px-4 py-3"
    >
      <p className="font-bold">
        {comment.by}が意見を募集中です。締め切りは
        {formatMonthDay(comment.until)}
        {comment.mustArrive && "(この日までに届くこと)"}
      </p>
      <a
        href={comment.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex items-center gap-1 py-1.5 text-sm font-bold text-primary-accent underline"
      >
        {comment.plan}の公式ページを見る
        <ArrowUpRight className="size-4 shrink-0" aria-hidden />
      </a>
    </div>
  ));
}
