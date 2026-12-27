import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layouts/container";
import { OFFICIAL, SITE } from "@/config/site";
import { UPDATES } from "@/config/updates";
import {
  bills,
  billsInSession,
  sessions,
  sessionsWithBills,
  tags,
  toListItem,
  years,
} from "@/data";
import { BillsBrowser } from "@/features/bills/client/components/bills-browser";
import { BillDisclaimer } from "@/features/bills/server/components/bill-disclaimer";
import { issues, toIssueSearchItem } from "@/features/issues/issues";
import { CurrentSession } from "@/features/sessions/client/components/current-session";
import { routes } from "@/lib/routes";
import {
  formatDate,
  formatDateWithDots,
  formatYearMonth,
} from "@/lib/utils/date";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE.name}｜市議会で決まったことと暮らしの課題を、やさしい言葉で`,
  },
};

export default function Home() {
  return (
    <>
      <Container className="pt-28 pb-14 md:pt-6">
        <div>
          {/* 画面には出さない見出し。読み上げソフトがページの題名として使う */}
          <h1 className="sr-only">{SITE.name}</h1>
          {/* SNS用の画像(tools/ogp/ogp.html)と、色と言葉をそろえた帯 */}
          <div className="mb-4 flex flex-col items-center gap-3 rounded-2xl border-b-8 border-primary-accent bg-linear-to-b from-mirai-gradient-end to-mirai-surface px-4 py-5 text-center">
            <p className="text-lg leading-normal font-bold sm:text-2xl">
              市議会で決まったことと
              <br />
              暮らしの課題を、やさしい言葉で
            </p>
            <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-bold">
              <span className="rounded-full bg-primary-accent px-4 py-1 text-white">
                市民の非公式サイト
              </span>
              <Link
                href={routes.about()}
                className="py-1.5 text-primary-accent underline"
              >
                このサイトについて
              </Link>
            </p>
          </div>
          <p className="mb-4 text-center text-sm leading-relaxed">
            <Link href={routes.updates()} className="inline-block py-1.5">
              更新：{formatDate(UPDATES[0].on)}{" "}
              <span className="inline-block text-primary-accent underline">
                {UPDATES[0].title}
              </span>
            </Link>
          </p>
          <CurrentSession sessions={sessions} initialToday={SITE.checkedOn} />
        </div>

        {/* 19文字がいつも1行に収まるよう、文字の大きさを幅に合わせる */}
        <div className="@container mt-10 mb-2">
          <h2 className="text-[length:min(1.875rem,5cqw)] leading-snug font-bold whitespace-nowrap">
            札幌市議会で何が決まったか、議案をみる
          </h2>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-mirai-text-secondary">
          2025年4月から{formatYearMonth(sessionsWithBills[0].end)}
          までに出された議案・意見書案・報告など
          {bills.length}件です。はじめは今年度(2026年4月から)の分を表示します。
          <a
            href={OFFICIAL.petitions}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            請願と陳情
          </a>
          は入っていません。
        </p>
        <Suspense>
          <BillsBrowser
            bills={bills.map(toListItem)}
            tags={tags.map(({ id, label, rank }) => ({ id, label, rank }))}
            sessions={sessionsWithBills.map(({ slug, name, year }) => ({
              slug,
              name,
              year,
            }))}
            years={years}
            issues={issues.map(toIssueSearchItem)}
          />
        </Suspense>
      </Container>

      <div className="bg-mirai-surface-muted py-12">
        <Container>
          <h2 className="mb-5 text-[22px] font-bold">これまでの会期</h2>
          {years.map((year) => (
            <div key={year} className="mb-6">
              <h3 className="mb-2 font-bold">{year}</h3>
              <ul className="divide-y divide-mirai-border overflow-hidden rounded-2xl border border-mirai-border bg-white">
                {sessionsWithBills
                  .filter((session) => session.year === year)
                  .map((session) => (
                    <li key={session.slug}>
                      <Link
                        href={routes.session(session.slug)}
                        className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50"
                      >
                        <span className="flex flex-1 flex-col">
                          <span className="text-[15px] font-bold">
                            {session.name}
                          </span>
                          <span className="text-xs text-mirai-text-muted">
                            {formatDateWithDots(session.start)} -{" "}
                            {formatDateWithDots(session.end)}
                          </span>
                        </span>
                        <span className="text-sm font-bold">
                          {billsInSession(session.slug).length}件
                        </span>
                        <ChevronRight className="size-4" aria-hidden />
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </Container>
      </div>
      <Container className="py-10">
        <BillDisclaimer />
      </Container>
    </>
  );
}
