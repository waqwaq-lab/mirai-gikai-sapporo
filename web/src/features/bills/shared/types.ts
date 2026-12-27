export type BillKind = "議案" | "諮問" | "意見書案" | "決議案" | "報告";
/** 議案の種類(予算・条例など)。テーマとは別に絞り込む */
export type BillType =
  | "budget"
  | "rule"
  | "contract"
  | "claim"
  | "people"
  | "opinion"
  | "other";
export type BillOutcome = "passed" | "rejected" | "answered" | "report";

export type Bill = {
  id: string;
  session: string;
  no: string;
  kind: BillKind;
  /** 正式な件名 */
  name: string;
  /** わかりやすい題名。解説がなければ件名と同じ */
  title: string;
  summary: string | null;
  explained: boolean;
  featured: boolean;
  tags: string[];
  type: BillType;
  submitted: string | null;
  decided: string | null;
  result: string;
  outcome: BillOutcome;
  committees: string[];
  referred: string | null;
  committeeDate: string | null;
  opposed: string[];
  proposers: string[] | "全議員";
  pdf: string;
  reason: string | null;
  normal: string | null;
  hard: string | null;
};

export type BillTag = { id: string; label: string };
/** rank は市民意識調査(2026年度)の順位。調査にないテーマは null */
export type Tag = BillTag & { description: string; rank: number | null };

/** 同じ事業や同じ話題の議案のまとまり */
export type RelatedGroup = { label: string; billIds: string[] };

export type Session = {
  slug: string;
  name: string;
  start: string;
  end: string;
  resultPdf: string | null;
  /** 会計年度(4月から翌年3月まで) */
  year: string;
};

/** 一覧と検索に必要な分だけ */
export type BillListItem = Pick<
  Bill,
  | "id"
  | "session"
  | "no"
  | "name"
  | "title"
  | "summary"
  | "explained"
  | "outcome"
  | "result"
  | "submitted"
  | "tags"
  | "type"
> & {
  split: boolean;
  featured: boolean;
  /** 検索だけに使う、説明の本文 */
  body: string;
};
