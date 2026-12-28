import { ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  getBill,
  getSession,
  hasDetailedPage,
  relatedTo,
  tagsOf,
} from "@/data";
import { BillStatusProgress } from "@/features/bills/client/components/bill-detail/bill-status-progress";
import {
  BillStatusBadge,
  SplitVoteBadge,
} from "@/features/bills/client/components/bill-list/bill-status-badge";
import { BillTag } from "@/features/bills/client/components/bill-list/bill-tag";
import type { Bill } from "@/features/bills/shared/types";
import { issuesOfBill } from "@/features/issues/related";
import { parseMarkdown } from "@/lib/markdown";
import { routes } from "@/lib/routes";
import { formatDateWithDots } from "@/lib/utils/date";
import { BillDisclaimer } from "./bill-disclaimer";
import { VoteSection } from "./vote-section";

const MARKDOWN_CLASS =
  "[&_h2]:mb-4 [&_h2]:text-[22px] [&_h2]:font-bold [&_li]:mb-3 [&_li:last-child]:mb-0 [&_li>ul]:mt-3 [&_section]:mb-9 [&_section]:rounded-lg [&_section]:border [&_section]:bg-white [&_section]:px-5 [&_section]:py-6 [&_ul]:list-disc [&_ul]:pl-6 leading-relaxed";

export async function BillDetailPage({
  id,
  level,
}: {
  id: string;
  level: "normal" | "hard";
}) {
  const bill = getBill(id);
  const session = bill && getSession(bill.session);
  if (!bill || !session) notFound();

  const isHard = level === "hard";
  const markdown = [bill.normal, isHard ? bill.hard : null]
    .filter(Boolean)
    .join("\n\n");
  const content = markdown ? await parseMarkdown(markdown) : null;

  return (
    <>
      <div className="mb-8 rounded-b-4xl bg-white">
        <Container className="pt-28 pb-8 md:pt-8">
          <Breadcrumb
            items={[
              { label: "トップ", href: routes.home() },
              { label: "議案", href: routes.billsList() },
              { label: session.name, href: routes.session(session.slug) },
              { label: bill.no },
            ]}
          />
          <h1 className="mt-6 mb-3 text-2xl font-bold leading-snug text-balance">
            {bill.title}
          </h1>
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex gap-1.5">
              <BillStatusBadge bill={bill} />
              {bill.opposed.length > 0 && <SplitVoteBadge />}
            </div>
            {bill.submitted && (
              <time className="text-xs font-medium text-mirai-text-muted">
                {formatDateWithDots(bill.submitted)} 提出
              </time>
            )}
          </div>
          {!bill.explained && (
            <p className="mb-4 font-bold text-mirai-text-muted">
              解説は準備中です
            </p>
          )}
          {bill.explained && (
            <p className="mb-4 leading-relaxed">{bill.summary}</p>
          )}
          <div className="mb-4 flex flex-wrap gap-2">
            {tagsOf(bill.tags).map((tag) => (
              <BillTag key={tag.id} tag={tag} />
            ))}
          </div>
          <p className="mb-4 text-sm font-medium text-mirai-text-muted">
            {bill.no} {bill.name}
          </p>
          {hasDetailedPage(bill) && (
            <Link
              href={
                isHard
                  ? routes.billDetail(bill.id)
                  : routes.billDetailHard(bill.id)
              }
              className="inline-flex items-center gap-0.5 text-sm font-bold text-primary-accent hover:opacity-80"
            >
              {isHard
                ? "やさしい説明を読む"
                : "金額や提案理由も含む詳しい説明を読む"}
              <ChevronRight className="size-4" />
            </Link>
          )}
        </Container>
      </div>

      <Container className="flex flex-col gap-9 pb-12">
        <BillStatusProgress bill={bill} />
        {content && <div className={`${MARKDOWN_CLASS} -mb-9`}>{content}</div>}
        {(isHard || !bill.explained) && <ReasonSection reason={bill.reason} />}
        <VoteSection bill={bill} />
        <IssueSection bill={bill} />
        <RelatedSection id={bill.id} />
        <a
          href={bill.pdf}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-fit items-center gap-2 rounded-full border border-black bg-white px-6 py-3 text-[15px] font-bold hover:bg-muted/50"
        >
          <FileText className="size-5 text-primary-accent" aria-hidden />
          公式の議案を読む(PDF)
        </a>
        <BillDisclaimer explained={bill.explained} />
      </Container>
    </>
  );
}

/** 関係する「暮らしの課題」。課題のまとめから議案へのリンクの、逆向き */
function IssueSection({ bill }: { bill: Bill }) {
  const { direct, sameTheme } = issuesOfBill(bill);
  if (direct.length + sameTheme.length === 0) return null;
  const rows = [
    ...direct.map((issue) => ({ issue, note: "この議案を取り上げています" })),
    ...sameTheme.map((issue) => ({ issue, note: "同じテーマの課題です" })),
  ];
  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">関係する暮らしの課題</h2>
      <ul className="divide-y divide-mirai-border rounded-lg border bg-white px-5 py-2">
        {rows.map(({ issue, note }) => (
          <li key={issue.id}>
            <Link
              href={routes.issue(issue.id)}
              className="flex items-center justify-between gap-3 py-3 hover:underline"
            >
              <span>
                <span className="block font-bold text-primary-accent">
                  {issue.title}
                </span>
                <span className="text-sm text-mirai-text-secondary">
                  {note}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 同じ事業の議案。年度をまたいで、出された順に並べる */
function RelatedSection({ id }: { id: string }) {
  const groups = relatedTo(id);
  if (groups.length === 0) return null;
  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">同じ事業・話題の議案</h2>
      <div className="flex flex-col gap-6 rounded-lg border bg-white px-5 py-6">
        {groups.map((group) => (
          <div key={group.label}>
            <h3 className="mb-1 font-bold">{group.label}</h3>
            <ol className="divide-y divide-mirai-border">
              {group.bills.map((bill) => {
                const when = `${getSession(bill.session)?.name} ${bill.no}`;
                return (
                  <li key={bill.id} className="py-2.5 text-sm">
                    <span className="block text-xs text-mirai-text-muted">
                      {when}
                    </span>
                    {bill.id === id ? (
                      <span className="font-bold">{bill.title}(この議案)</span>
                    ) : (
                      <Link
                        href={routes.billDetail(bill.id)}
                        className="font-bold text-primary-accent underline"
                      >
                        {bill.title}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function ReasonSection({ reason }: { reason: string | null }) {
  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">公式の提案理由</h2>
      <div className="rounded-lg border bg-white px-5 py-6 leading-relaxed">
        {reason ? (
          <blockquote className="border-l-4 border-mirai-gradient-start pl-4">
            {reason}
          </blockquote>
        ) : (
          <p>
            この議案の資料には「理由」の欄がありません。内容は公式のPDFをご覧ください。
          </p>
        )}
      </div>
    </section>
  );
}
