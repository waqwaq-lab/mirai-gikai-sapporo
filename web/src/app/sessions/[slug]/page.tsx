import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { OFFICIAL } from "@/config/site";
import { billsInSession, getSession, sessionsWithBills } from "@/data";
import { BillCardList } from "@/features/bills/server/components/bill-card-list";
import { BillDisclaimer } from "@/features/bills/server/components/bill-disclaimer";
import type { BillKind } from "@/features/bills/shared/types";
import { routes } from "@/lib/routes";
import { formatDateWithDots } from "@/lib/utils/date";

type Props = { params: Promise<{ slug: string }> };

const KINDS: { kind: BillKind; note: string }[] = [
  { kind: "議案", note: "予算、条例、契約など、議会が決めるもの" },
  { kind: "諮問", note: "市長が議会に意見を求めるもの" },
  { kind: "意見書案", note: "市議会として国などに求めることの案" },
  { kind: "決議案", note: "市議会としての意思を示すものの案" },
  { kind: "報告", note: "市長から議会への報告(議決はなし)" },
];

export const dynamicParams = false;
export const generateStaticParams = () =>
  sessionsWithBills.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const session = getSession((await params).slug);
  if (!session) return {};
  return {
    title: `${session.name}の議案`,
    description: `札幌市議会の${session.name}に出された議案など${billsInSession(session.slug).length}件と、その結果です。`,
  };
}

export default async function SessionPage({ params }: Props) {
  const session = getSession((await params).slug);
  if (!session) notFound();
  const bills = billsInSession(session.slug);

  return (
    <Container className="pt-28 pb-12 md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "議案", href: routes.billsList() },
          { label: session.name },
        ]}
      />
      <h1 className="mt-4 text-3xl font-bold">{session.name}</h1>
      <p className="mt-2 mb-10 text-sm text-mirai-text-secondary">
        {formatDateWithDots(session.start)} - {formatDateWithDots(session.end)}
        ・全{bills.length}件・
        <a
          href={session.resultPdf ?? OFFICIAL.results}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          公式の審議結果(PDF)
        </a>
      </p>
      {KINDS.map(({ kind, note }) => {
        const rows = bills.filter((bill) => bill.kind === kind);
        if (rows.length === 0) return null;
        return (
          <section key={kind} className="mb-12">
            <h2 className="text-[22px] font-bold">
              {kind} <span className="text-base">{rows.length}件</span>
            </h2>
            <p className="mb-4 text-sm text-mirai-text-secondary">{note}</p>
            <BillCardList bills={rows} />
          </section>
        );
      })}
      <BillDisclaimer />
    </Container>
  );
}
