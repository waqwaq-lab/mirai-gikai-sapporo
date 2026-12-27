import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { OFFICIAL, SITE } from "@/config/site";
import { bills, sessionsWithBills } from "@/data";
import { SURVEY } from "@/features/issues/issues";
import { routes } from "@/lib/routes";
import { formatDate, formatYearMonth } from "@/lib/utils/date";

export const metadata: Metadata = { title: "このサイトについて" };

const SOURCES = [
  { label: "議案等一覧", href: OFFICIAL.billList },
  { label: "本会議の結果(議決事件一覧表)", href: OFFICIAL.results },
  { label: "意見書・決議", href: OFFICIAL.opinions },
  { label: "会議日程", href: OFFICIAL.schedule },
  { label: "さっぽろ市議会だより No.152", href: OFFICIAL.dayori },
  { label: "令和8年度予算・補正予算の概要", href: OFFICIAL.budget },
  { label: "令和7年度予算・補正予算・決算の概要", href: OFFICIAL.budget2025 },
  { label: "令和6年度決算の概要", href: OFFICIAL.budget2024 },
];

export default function AboutPage() {
  const explained = bills.filter((bill) => bill.explained).length;
  return (
    <Container className="pt-28 pb-14 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "このサイトについて" },
        ]}
      />
      <h1 className="mt-4 mb-8 text-3xl font-bold">このサイトについて</h1>
      <Section title="目的">
        <p>{SITE.description}</p>
        <p>
          <strong>
            これは政党チームみらいが運営しているものではありません。
          </strong>
          札幌市・札幌市議会の公式サイトでもありません。
        </p>
      </Section>
      <Section title="載せているもの">
        <p>
          2025年度と2026年度(2025年4月から
          {formatYearMonth(sessionsWithBills[0].end)}
          まで)の議案・諮問・意見書案・決議案・報告の
          {bills.length}件です。
          {explained === bills.length
            ? "すべてに、わかりやすい題名と説明を付けました。"
            : `このうち${explained}件に、わかりやすい題名と説明を付けました。残りは「解説は準備中」とし、公式の件名と提案理由だけを載せています。`}
        </p>
        <p>
          請願と陳情、議員ごとの賛否、質問した議員の名前は載せていません。議案の資料に個人の名前がある場合も、このサイトには書いていません。
        </p>
      </Section>
      <Section title="テーマの分け方">
        <p>
          議案のテーマは、
          <ExternalLink href={SURVEY.url}>{SURVEY.label}</ExternalLink>
          で市民に聞いた22の項目に、「予算・税金」「水道・下水道」「市役所の運営・手続き」「国の政治・外交」の4つを足したものです。どの議案をどのテーマに入れるかは、AIが議案の内容から決めました。市の分類ではありません。
        </p>
      </Section>
      <Section title="説明の作り方">
        <p>
          題名と説明は、公式資料をもとにAIを使って書いたものです。議案の件数と番号、令和8年第3回定例会の会派の賛否、主な補正予算の合計は、公式資料と一致することをプログラムで確かめています。会計ごとの決算書は、市がまとめた「決算の概要」の部分をもとにしました。
        </p>
        <p>
          資料は{formatDate(SITE.checkedOn)}
          に確かめました。その後の訂正や更新は、次の確認まで反映されません。正確な内容は公式資料をご確認ください。
        </p>
      </Section>
      <Section title="更新">
        <p>
          月に1回をめどに公式資料を確かめ、変わったところを直します。直した内容は
          <Link
            href={routes.updates()}
            className="text-primary-accent underline"
          >
            更新の記録
          </Link>
          に載せます。
        </p>
      </Section>
      <Section title="もとにした公式資料">
        <ul className="list-disc space-y-1 pl-6">
          {SOURCES.map((source) => (
            <li key={source.href}>
              <ExternalLink href={source.href}>{source.label}</ExternalLink>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="ソースコードとライセンス">
        <p>
          <ExternalLink href={SITE.upstreamSite}>みらい議会</ExternalLink>の
          <ExternalLink href={SITE.upstreamRepo}>公開コード</ExternalLink>
          を、2026年12月26日に札幌市議会用に改変したものです。ライセンスは
          AGPL-3.0 です。
        </p>
        <p>
          本家との主な違いは、データベースを使わず公式資料から作ったデータを読むこと、衆議院・参議院の流れを市議会の流れに変えたこと、AIチャットとAIインタビューを外したことです。
        </p>
        <p>
          {SITE.sourceRepo ? (
            <ExternalLink href={SITE.sourceRepo}>
              このサイトのソースコード
            </ExternalLink>
          ) : (
            "この版は公開前です。公開するときに、ソースコードへのリンクをここに載せます。"
          )}
        </p>
      </Section>
    </Container>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-9 space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary-accent underline"
    >
      {children}
    </a>
  );
}
