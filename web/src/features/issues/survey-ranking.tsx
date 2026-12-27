import Link from "next/link";
import { routes } from "@/lib/routes";
import { issues, SURVEY, SURVEY_LAST } from "./issues";
import { RANKING, surveyOf } from "./survey";

export function SurveyRanking() {
  return (
    <section id="survey" className="mb-10 scroll-mt-28">
      <h2 className="text-[22px] font-bold">
        市民の要望22項目と、関係する議案
      </h2>
      <p className="mt-2 mb-4 text-sm">
        市に「力を入れてほしい」と答えた人の割合です。2026年10月に、18歳以上の市民5,000人に聞き、2,083人が答えました(回収率41.7%)。22の項目それぞれに答える形なので、1人がいくつも選べます。項目ごとに、2025年4月からの議案と、課題のくわしいまとめに進めます。
      </p>
      <table className="w-full border-collapse overflow-hidden rounded-lg bg-white text-sm">
        <thead>
          <tr className="border-b-2 border-mirai-border text-xs text-mirai-text-secondary">
            <th scope="col" className="w-11 py-2 text-center">
              順位
            </th>
            <th scope="col" className="px-2 py-2 text-left">
              項目
            </th>
            <th scope="col" className="w-16 px-2 py-2 text-right">
              割合
            </th>
            <th scope="col" className="w-14 px-2 py-2 text-right">
              前年度
            </th>
          </tr>
        </thead>
        <tbody>
          {RANKING.map(([name, percent, lastRank, issueId], index) => {
            const { tagId, billCount = 0 } = surveyOf(issueId) ?? {};
            const issue = issues.find(({ id }) => id === issueId);
            return (
              <tr key={name} className="border-b border-mirai-border">
                <td className="py-2.5 text-center font-bold">{index + 1}</td>
                <td className="px-2 py-2.5">
                  <span className="font-medium">{name}</span>
                  <span
                    className="mt-1 block h-1.5 rounded-full bg-primary"
                    style={{ width: `${percent}%` }}
                    aria-hidden
                  />
                  <span className="mt-1 flex flex-wrap gap-x-4 text-sm">
                    {billCount > 0 && tagId ? (
                      <Link
                        href={routes.billsWithTag(tagId)}
                        className="py-1.5 font-bold text-primary-accent underline"
                      >
                        議案{billCount}件
                      </Link>
                    ) : (
                      <span className="py-1.5 text-mirai-text-muted">
                        議案0件
                      </span>
                    )}
                    <Link
                      href={routes.issue(issueId)}
                      className="py-1.5 font-bold text-primary-accent underline"
                    >
                      くわしいまとめ({issue?.title})
                    </Link>
                  </span>
                </td>
                <td className="px-2 py-2.5 text-right font-bold">
                  {percent.toFixed(1)}%
                </td>
                <td className="px-2 py-2.5 text-right text-mirai-text-secondary">
                  {lastRank}位
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm">
        <li>
          <strong>議案が0件や少ない項目:</strong>
          「市が何もしていない」という意味ではありません。毎年の除雪や川の整備などは、一つひとつの議案ではなく、市全体の予算の中で決まります。
        </li>
        <li>
          <strong>年代による違い:</strong>
          「子どもの教育」は全体で15位ですが、29歳以下では68.3%、30代では70.2%と高くなっています。
        </li>
      </ul>
      <div className="mt-5 rounded-lg border border-mirai-border bg-white px-5 py-4 text-sm">
        <h3 className="font-bold">調査の22項目にない課題</h3>
        <p className="mt-1">
          市の財政と物価高は、この調査では聞いていません。暮らしへの影響が大きいため、別にまとめました。
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {issues
            .filter(({ id }) => !RANKING.some((row) => row[3] === id))
            .map((issue) => (
              <li key={issue.id}>
                <Link
                  href={routes.issue(issue.id)}
                  className="py-1.5 font-bold text-primary-accent underline"
                >
                  {issue.title}
                </Link>
              </li>
            ))}
        </ul>
      </div>
      <p className="mt-3 text-sm text-mirai-text-muted">
        出典:
        <a
          href={SURVEY.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {SURVEY.label}
        </a>
        (報告書56ページ)、前年度の順位は
        <a
          href={SURVEY_LAST.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {SURVEY_LAST.label}
        </a>
        (報告書59ページ)。「そう思う」と「ある程度そう思う」の合計です。
      </p>
    </section>
  );
}
