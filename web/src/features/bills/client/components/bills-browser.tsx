"use client";

import { ChevronDown, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BillListItem, BillTag } from "@/features/bills/shared/types";
import {
  searchRows,
  toSearchRow,
} from "@/features/bills/shared/utils/search-bills";
import type { IssueSearchItem } from "@/features/issues/issues";
import { routes } from "@/lib/routes";
import { BillSearchCard } from "./bill-list/bill-search-card";
import { ThemeMenu } from "./theme-menu";

const ALL_YEARS = "all";
/** 「身近な議案」のボタン。テーマと同じように選べる。選ぶ基準は README にある */
const FAMILIAR = "familiar";
/** 一度に出す件数 */
const PAGE_SIZE = 20;

export function BillsBrowser({
  bills,
  tags,
  sessions,
  years,
  issues,
}: {
  bills: BillListItem[];
  /** rank は市民意識調査の順位。調査の22項目でなければ null */
  tags: (BillTag & { rank: number | null })[];
  sessions: { slug: string; name: string; year: string }[];
  /** 新しい順。最初の年度を、はじめに表示する */
  years: string[];
  issues: IssueSearchItem[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const tagId = params.get("tag");
  const yearOf = useMemo(
    () => new Map(sessions.map((s) => [s.slug, s.year])),
    [sessions]
  );
  const yearParam = params.get("year");
  const year =
    yearParam === ALL_YEARS || years.includes(yearParam ?? "")
      ? yearParam
      : years[0];
  const [draft, setDraft] = useState(query);
  // スマホではテーマを折りたたむ。パソコンの幅では、いつも全部出す
  const [themesOpen, setThemesOpen] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const goToResults = useRef(false);

  // 戻る・進むで URL の検索語が変わったら、入力欄もそろえる
  useEffect(() => setDraft(query), [query]);

  // 「議案4件」などのリンクを直接開いたとき、一覧はあとから出るので、自分で結果まで進む
  useEffect(() => {
    if (window.location.hash !== "#results") return;
    results.current?.scrollIntoView({ block: "start" });
    // 印を残すと、議案を読んで戻ったときに、見ていた場所ではなく先頭へ戻ってしまう
    const { pathname, search } = window.location;
    window.history.replaceState(null, "", `${pathname}${search}`);
  }, []);

  // 絞り込んだあと、結果が画面の外にあれば、そこまで動かす
  // biome-ignore lint/correctness/useExhaustiveDependencies: 画面が変わったあとに動かすため、変わる値を見張る
  useEffect(() => {
    if (!goToResults.current || !results.current) return;
    goToResults.current = false;
    const { top } = results.current.getBoundingClientRect();
    if (top < 96 || top > window.innerHeight * 0.7) {
      results.current.scrollIntoView({ block: "start" });
    }
  }, [params, themesOpen]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("show");
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    router.replace(`${routes.billsList()}${qs ? `?${qs}` : ""}`, {
      scroll: false,
    });
  };

  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);
  const billRows = useMemo(
    () =>
      bills.map((bill) => {
        const billTags = bill.tags.flatMap((id) => tagMap.get(id) ?? []);
        return toSearchRow(
          { bill, tags: billTags },
          [
            bill.name,
            bill.no,
            bill.title,
            bill.summary,
            ...billTags.map(({ label }) => label),
          ],
          [bill.body]
        );
      }),
    [bills, tagMap]
  );
  const issueRows = useMemo(
    () =>
      issues.map((issue) =>
        toSearchRow(issue, [issue.title, issue.summary], [issue.body])
      ),
    [issues]
  );
  const searched = useMemo(
    () =>
      searchRows(billRows, query).map(({ item, onlyInBody }) => ({
        ...item,
        onlyInBody,
      })),
    [billRows, query]
  );
  const foundIssues = useMemo(
    () => (query ? searchRows(issueRows, query).map(({ item }) => item) : []),
    [issueRows, query]
  );

  const count = (f: { year?: string | null; tagId?: string | null }) => {
    const want = { year, tagId, ...f };
    return searched.filter(
      ({ bill }) =>
        (want.year === ALL_YEARS || yearOf.get(bill.session) === want.year) &&
        (!want.tagId ||
          (want.tagId === FAMILIAR
            ? bill.featured
            : bill.tags.includes(want.tagId)))
    );
  };
  const shown = count({});
  // 出す件数は URL に入れる。議案を読んで戻ったときも、続きから見られる
  const limit = Math.max(PAGE_SIZE, Number(params.get("show")) || 0);
  const rest = shown.length - limit;
  /** いまの条件のまま、2年度分に広げたときに増える件数 */
  const moreInAllYears = count({ year: ALL_YEARS }).length - shown.length;
  /** テーマを外したときに増える件数。検索したときだけ案内する */
  const moreWithoutTheme =
    query && tagId ? count({ tagId: null }).length - shown.length : 0;
  // 議案番号は会期ごとに1から始まるので、「令和8年第4回」を前に付ける
  const sessionLabels = new Map(
    sessions.map((s) => [s.slug, s.name.replace("定例会", "")])
  );
  const withBills = <T extends { id: string }>(tag: T) => ({
    ...tag,
    bills: count({ tagId: tag.id }).map(({ bill }) => ({
      id: bill.id,
      no: `${sessionLabels.get(bill.session)} ${bill.no}`,
      title: bill.title,
    })),
  });
  const themes = tags.map(withBills);
  const familiar = withBills({ id: FAMILIAR, label: "身近な議案" });
  const surveyThemes = themes.filter(({ rank }) => rank !== null);
  const otherThemes = themes.filter(({ rank }) => rank === null);
  const hasEmptyTheme = themes.some((tag) => tag.bills.length === 0);
  const chooseTheme = (id: string | null) => {
    goToResults.current = true;
    setThemesOpen(false);
    update({ tag: id });
  };
  const themeChip = (tag: typeof familiar) => (
    <ThemeMenu
      key={tag.id}
      label={tag.label}
      bills={tag.bills}
      className={
        themesOpen || tag.id === FAMILIAR || tag.id === tagId
          ? undefined
          : "hidden sm:block"
      }
    >
      <Chip
        label={tag.label}
        active={tagId === tag.id}
        count={tag.bills.length}
        onClick={() => chooseTheme(tag.id)}
      />
    </ThemeMenu>
  );

  return (
    <>
      <form
        className="mb-5"
        onSubmit={(event) => {
          event.preventDefault();
          goToResults.current = true;
          update({ q: draft.trim() || null });
        }}
      >
        <div className="flex h-12 items-center gap-2.5 rounded-full border border-mirai-border bg-white pr-1.5 pl-5 focus-within:border-primary">
          <input
            type="search"
            aria-label="議案と暮らしの課題を検索"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="除雪、給食費など"
            className="w-full bg-transparent text-base outline-none"
          />
          <button
            type="submit"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary-accent px-4 text-sm font-bold text-white"
          >
            <Search className="size-4" aria-hidden />
            検索
          </button>
        </div>
      </form>

      <FilterGroup label="年度">
        {[...years, ALL_YEARS].map((key) => (
          <Chip
            key={key}
            label={key === ALL_YEARS ? "すべて" : key}
            active={year === key}
            count={count({ year: key }).length}
            onClick={() => update({ year: key === years[0] ? null : key })}
          />
        ))}
      </FilterGroup>
      <FilterGroup label="テーマ:市民の要望22項目">
        <Chip
          label="すべて"
          active={!tagId}
          count={count({ tagId: null }).length}
          onClick={() => chooseTheme(null)}
        />
        {themeChip(familiar)}
        {surveyThemes.map(themeChip)}
        <button
          type="button"
          aria-expanded={themesOpen}
          onClick={() => setThemesOpen(!themesOpen)}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary-accent bg-white px-3.5 py-1.5 text-sm font-bold text-primary-accent sm:hidden"
        >
          {themesOpen ? "テーマを閉じる" : "テーマを選ぶ"}
          <ChevronDown
            className={`size-4 ${themesOpen ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
      </FilterGroup>
      <FilterGroup
        label="そのほかのテーマ"
        className={
          themesOpen || otherThemes.some(({ id }) => id === tagId)
            ? ""
            : "hidden sm:block"
        }
      >
        {otherThemes.map(themeChip)}
      </FilterGroup>
      {hasEmptyTheme && (
        <p
          className={`-mt-1 mb-4 text-sm leading-relaxed text-mirai-text-secondary ${themesOpen ? "" : "hidden sm:block"}`}
        >
          0件のテーマは「市が何もしていない」という意味ではありません。毎年の除雪や川の整備などは、一つひとつの議案ではなく、市全体の予算の中で決まります。
        </p>
      )}

      {tagId === FAMILIAR && (
        <p className="mb-4 text-sm leading-relaxed text-mirai-text-secondary">
          「身近な議案」は、議決した議案のうち、市民が受け取るお金や払うお金、使うサービス、手続きが変わるものを、AIが選びました。国への意見書や、市役所の中のお金・人事の議案は入れていません。
        </p>
      )}

      <div ref={results} id="results" className="scroll-mt-28 pt-2">
        {query && <FoundIssues query={query} issues={foundIssues} />}
        <p className="mb-3 text-base font-bold" aria-live="polite">
          {[
            year === ALL_YEARS ? "2年度分" : year,
            tagId === FAMILIAR
              ? familiar.label
              : tagId && tagMap.get(tagId)?.label,
            query && `「${query}」`,
          ]
            .filter(Boolean)
            .join("・")}
          の議案 {shown.length}件
        </p>
        <div className="flex flex-col items-start gap-1 not-empty:mb-3">
          {moreInAllYears > 0 && (query || tagId) && (
            <TextButton
              onClick={() => {
                goToResults.current = true;
                update({ year: ALL_YEARS });
              }}
            >
              ほかの年度に{shown.length > 0 && "も"}
              {moreInAllYears}件あります。2年度分を見る
            </TextButton>
          )}
          {moreWithoutTheme > 0 && (
            <TextButton onClick={() => chooseTheme(null)}>
              テーマの絞り込みを外すと、あと{moreWithoutTheme}件あります
            </TextButton>
          )}
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-mirai-border bg-white px-6 py-14 text-center">
          <p className="font-bold">該当する議案が見つかりませんでした</p>
          <p className="mt-1.5 text-sm text-mirai-text-muted">
            短い言葉や、別の言い方でも試してください
          </p>
          <button
            type="button"
            className="mt-4 text-sm font-bold text-primary-accent underline"
            onClick={() =>
              router.replace(routes.billsList(), { scroll: false })
            }
          >
            条件をすべて解除する
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.slice(0, limit).map(({ bill, tags: billTags, onlyInBody }) => (
            <li key={bill.id}>
              <BillSearchCard bill={bill} tags={billTags} />
              {onlyInBody && (
                <p className="mt-1 px-2 text-xs text-mirai-text-muted">
                  「{query}」は、この議案の説明の本文にあります
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {rest > 0 && (
        <button
          type="button"
          onClick={() => update({ show: String(limit + PAGE_SIZE) })}
          className="mt-5 w-full rounded-full border border-primary-accent bg-white py-3 font-bold text-primary-accent hover:bg-muted/50"
        >
          次の{Math.min(rest, PAGE_SIZE)}件を見る(残り{rest}件)
        </button>
      )}
    </>
  );
}

/** 検索語に合う「暮らしの課題」。題名や要約で見つかったものを先に、5つまで出す */
function FoundIssues({
  query,
  issues,
}: {
  query: string;
  issues: IssueSearchItem[];
}) {
  if (issues.length === 0) return null;
  const item = (issue: IssueSearchItem) => (
    <li key={issue.id}>
      <Link
        href={routes.issue(issue.id)}
        className="flex items-center justify-between gap-3 py-2.5 text-[15px] font-bold text-primary-accent hover:underline"
      >
        {issue.title}
        <ChevronRight className="size-4 shrink-0" aria-hidden />
      </Link>
    </li>
  );
  return (
    <section className="mb-6 rounded-2xl border border-mirai-border bg-white px-5 py-4">
      <h3 className="font-bold">
        「{query}」が出てくる暮らしの課題 {issues.length}件
      </h3>
      <ul className="mt-1 divide-y divide-mirai-border">
        {issues.slice(0, 5).map(item)}
      </ul>
      {issues.length > 5 && (
        <details>
          <summary className="cursor-pointer py-2 text-sm font-bold">
            ほかの{issues.length - 5}件も見る
          </summary>
          <ul className="divide-y divide-mirai-border">
            {issues.slice(5).map(item)}
          </ul>
        </details>
      )}
    </section>
  );
}

function TextButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="py-1.5 text-left text-sm font-bold text-primary-accent underline"
    >
      {children}
    </button>
  );
}

function FilterGroup({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className={`mb-4 ${className}`}>
      <legend className="mb-2 text-sm font-bold text-mirai-text-secondary">
        {label}
      </legend>
      <div className="relative flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

function Chip({
  label,
  active,
  count,
  onClick,
}: {
  label: string;
  active: boolean;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-bold ${
        active
          ? "border-primary-accent bg-primary-accent text-white"
          : "border-mirai-border bg-white text-mirai-text"
      } ${count === 0 && !active ? "opacity-50" : ""}`}
    >
      {label}
      <span
        className={`font-lexend text-xs ${active ? "text-white" : "text-mirai-text-muted"}`}
      >
        {count}
      </span>
    </button>
  );
}
