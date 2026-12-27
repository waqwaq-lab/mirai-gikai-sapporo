import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE } from "@/config/site";
import { BillDisclaimer } from "@/features/bills/server/components/bill-disclaimer";
import { issues } from "@/features/issues/issues";
import { CommentBadge } from "@/features/issues/public-comment";
import { surveyOf } from "@/features/issues/survey";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: `暮らしの${issues.length}の課題`,
  description: `札幌市民の要望が多い順に22項目と、市の財政、物価高の${issues.length}の課題の一覧です。いまの状況と、意見を募集中の計画の締め切りが分かります。`,
};

export default function IssueListPage() {
  return (
    <>
      <Container className="flex flex-col gap-14 pt-28 pb-14 md:pt-8">
        <section>
          <div className="mb-4">
            <Breadcrumb
              items={[
                { label: "トップ", href: routes.home() },
                { label: `暮らしの${issues.length}の課題` },
              ]}
            />
          </div>
          <div className="mb-5">
            <h1 className="text-[28px] leading-normal font-bold sm:text-[34px]">
              暮らしの{issues.length}の課題
            </h1>
            <Link
              href={routes.issues()}
              className="inline-flex items-center gap-0.5 py-2 text-sm font-bold text-primary-accent underline"
            >
              {issues.length}の課題の説明と、アンケート結果を読む
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <p className="mt-1 text-sm leading-relaxed text-mirai-text-secondary">
              市民へのアンケート（2026年度）で要望の多い順に22項目と、市の財政、物価高を取り上げています。解決策は、AI・サイト作成者が公式資料をもとに考えた案です。市や市議会の見解ではありません。
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {issues.map((issue) => {
              const survey = surveyOf(issue.id);
              return (
                <li key={issue.id}>
                  <Link
                    href={routes.issue(issue.id)}
                    className="flex h-full flex-col gap-1.5 rounded-xl border border-black bg-white p-4 hover:bg-muted/50"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-base font-bold">{issue.title}</span>
                      <span className="shrink-0 text-sm font-bold text-primary-accent">
                        {survey
                          ? `${survey.rank}位 ${survey.percent.toFixed(1)}%`
                          : "調査にない課題"}
                      </span>
                    </span>
                    <span className="text-sm text-mirai-text-secondary">
                      {issue.stage}
                    </span>
                    <CommentBadge
                      comments={issue.comments}
                      initialToday={SITE.checkedOn}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-mirai-text-secondary">
            %は、市に「力を入れてほしい」と答えた人の割合です。
          </p>
        </section>
      </Container>

      <Container className="py-10">
        <BillDisclaimer />
      </Container>
    </>
  );
}
