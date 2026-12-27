import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE } from "@/config/site";
import { CITY_REQUEST, issues } from "@/features/issues/issues";
import { SurveyRanking } from "@/features/issues/survey-ranking";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: `アンケート結果と、${issues.length}の課題の説明`,
  description: `札幌市民の要望が多い順に22項目と、市の財政、物価高の${issues.length}の課題について、公式資料による事実と、解決策の案をまとめました。`,
};

export default function IssuesPage() {
  return (
    <Container className="pt-28 pb-12 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "アンケート結果" },
        ]}
      />
      <h1 className="mt-4 mb-4 text-[26px] leading-snug font-bold sm:text-3xl">
        アンケート結果と、{issues.length}の課題の説明
      </h1>
      <p className="mb-4 rounded-lg border border-stance-neutral bg-stance-neutral-badge-bg px-5 py-4 text-sm">
        「事実」と「いまの状況」は公式資料によります。
        <strong>
          市の財政と物価高を加えたこと、「根っこにあるもの」、「市と市議会でできること」は、AI・サイト作成者が考えた案です。
        </strong>
        「国や北海道に求めること」には、市の要望、市議会の意見書、AI・サイト作成者の案のどれかを印で示しました。「AI・サイト作成者の案」表示部分は提案であり、市や市議会の見解ではなく、効果を確かめたものでもありません。
        {formatDate(SITE.checkedOn)}に確かめた資料によります。
      </p>

      <SurveyRanking />

      <section className="mb-10 space-y-3">
        <h2 className="mt-8 text-[22px] font-bold">
          暮らしの{issues.length}の課題に共通すること
        </h2>
        <p>
          多くの課題が、
          <strong>働く人が減ることと、費用が増えること</strong>
          につながっています。市の審議会の資料では、15〜64歳の人口は2020年から2060年までに40万人(33.1%)減る見込みです。
        </p>
        <p>
          そのため、「全部をこれまでどおり続ける」という答えは選びにくくなっています。解決策の案には、良くなることだけでなく、
          <strong>引きかえになること</strong>も書きました。
        </p>
        <h3 className="pt-2 font-bold">課題の選び方</h3>
        <p>
          1から22までは、市民意識調査で聞かれた
          <a href="#survey" className="text-primary-accent underline">
            22の項目
          </a>
          を、要望の強い順に全部取り上げました。23の市の財政と24の物価高は調査で聞いていませんが、どの項目にも影響するため、AI・サイト作成者が加えました。
        </p>
        <h3 className="pt-2 font-bold">
          国や北海道に頼むときに大事なこと(AI・サイト作成者の案)
        </h3>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            「足りない額」を数字で示す。雪の費用のように、国の計算と実際の差を出すと、何を直せばよいかが伝わります。
          </li>
          <li>
            同じ悩みの市と組む。雪は雪国の市と、バスや老朽化は政令指定都市と一緒に求めます。
          </li>
          <li>
            頼んだ結果を毎年公表する。市がまとめた昨年度の結果には、学校施設の補助単価の引き上げや、上下水道の管への補助の拡充が挙がっています。
          </li>
          <li>
            返事を待つ間も、市でできることを進める。要望や意見書に、国が従う義務はありません。
          </li>
        </ul>
        <p className="text-sm">
          出典:
          <ExternalLink href={CITY_REQUEST.url}>
            {CITY_REQUEST.label}
          </ExternalLink>
          、
          <ExternalLink href="https://www.city.sapporo.jp/documents/185902/11_daitoshi_080515_siryou1.pdf">
            令和8年度札幌市重点要望の主な要望結果
          </ExternalLink>
        </p>
      </section>
    </Container>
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
