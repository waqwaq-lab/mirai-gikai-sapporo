import type { Bill } from "@/features/bills/shared/types";
import { issues } from "./issues";
import { surveyOf } from "./survey";

/**
 * 議案に関係する課題。まとめの中で取り上げているものを先に、
 * 同じテーマのものをそのあとに並べる。
 */
export function issuesOfBill(bill: Bill) {
  const direct = issues.filter(
    ({ billIds, requests }) =>
      billIds.includes(bill.id) ||
      requests.some(({ billId }) => billId === bill.id)
  );
  const sameTheme = issues.filter((issue) => {
    if (direct.includes(issue)) return false;
    // 市の財政は調査の項目ではないので、「予算・税金」のテーマに合わせる
    const tagId = issue.id === "finance" ? "money" : surveyOf(issue.id)?.tagId;
    return Boolean(tagId && bill.tags.includes(tagId));
  });
  return { direct, sameTheme };
}
