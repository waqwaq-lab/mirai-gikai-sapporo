import "server-only";
import type {
  Bill,
  BillListItem,
  RelatedGroup,
  Session,
  Tag,
} from "@/features/bills/shared/types";
import billsJson from "./generated/bills.json";
import relatedJson from "./generated/related.json";
import sessionsJson from "./generated/sessions.json";
import tagsJson from "./generated/tags.json";

export const bills = billsJson as Bill[];
export const sessions = sessionsJson as Session[];
export const tags = tagsJson as Tag[];

const relatedGroups = relatedJson as RelatedGroup[];

export const getBill = (id: string) => bills.find((bill) => bill.id === id);
export const getSession = (slug: string) =>
  sessions.find((session) => session.slug === slug);
export const billsInSession = (slug: string) =>
  bills.filter((bill) => bill.session === slug);
export const sessionsWithBills = sessions.filter(
  (session) => billsInSession(session.slug).length > 0
);
/** 年度の一覧。新しい順 */
export const years = [...new Set(sessionsWithBills.map(({ year }) => year))];
/** 議案がそろっている、いちばん新しい会期 */
export const latestSession = sessionsWithBills[0];

export const toListItem = (bill: Bill): BillListItem => ({
  id: bill.id,
  session: bill.session,
  no: bill.no,
  name: bill.name,
  title: bill.title,
  summary: bill.summary,
  explained: bill.explained,
  outcome: bill.outcome,
  result: bill.result,
  submitted: bill.submitted,
  tags: bill.tags,
  type: bill.type,
  split: bill.opposed.length > 0,
  featured: bill.featured,
  body: [bill.normal, bill.hard].filter(Boolean).join("\n"),
});

/** 詳しい説明で増える内容(金額の内訳や提案理由)がある議案だけ、ページを分ける */
export const hasDetailedPage = (bill: Bill) =>
  bill.explained && Boolean(bill.hard || bill.reason);

export const tagsOf = (ids: string[]) =>
  ids.flatMap((id) => tags.find((tag) => tag.id === id) ?? []);

export const billsWithTag = (tagId: string) =>
  bills.filter((bill) => bill.tags.includes(tagId));

/** 同じ事業の議案を、年度をまたいで古い順に並べる */
export const relatedTo = (id: string) =>
  relatedGroups
    .filter(({ billIds }) => billIds.includes(id))
    .map(({ label, billIds }) => ({
      label,
      bills: billIds
        .flatMap((billId) => getBill(billId) ?? [])
        .sort((a, b) => (a.submitted ?? "").localeCompare(b.submitted ?? "")),
    }));

/** 会派の一覧。健康さっぽろは2025年8月1日から、グリッド札幌は2026年11月13日から */
export const partiesInSession = (slug: string) => [
  "自由民主党",
  "民主市民連合",
  "公明党",
  "日本共産党",
  "2人の会派※",
  "1人の会派※",
  "未来さっぽろ",
  ...(["r7-1r", "r7-2t"].includes(slug) ? [] : ["健康さっぽろ"]),
  "大地さっぽろ",
  "市民ネットワーク北海道",
  ...(slug === "r8-4t" ? ["グリッド札幌"] : []),
  "日本維新の会",
];
