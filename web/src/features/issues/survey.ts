import { billsWithTag, tags } from "@/data";

/**
 * 令和8年度第3回市民意識調査「力を入れてほしい」。
 * [項目, 2026年度の%, 2025年度の順位, 関係する課題の id]
 * 割合は報告書56ページの順位表、前年度の順位は令和7年度の報告書59ページによる。
 * 並び順は順位で、議案のテーマ(data/tags.json の rank)と対応する。
 */
export const RANKING: [string, number, number, string][] = [
  ["除雪", 83.3, 1, "snow"],
  ["公共交通の便利さ", 73.8, 4, "bus"],
  ["道路の整備・維持管理", 72.7, 2, "infrastructure"],
  ["犯罪のない安全で安心なまちづくり", 71.9, 3, "safety"],
  ["地震・火災・水害などの防災対策", 67.2, 5, "disaster"],
  ["交通安全対策", 66.2, 6, "traffic"],
  ["高齢者福祉", 62.5, 7, "aging"],
  ["産業や経済の振興、雇用の推進", 62.0, 9, "economy"],
  ["健康づくり、医療、衛生", 61.0, 8, "health"],
  ["ごみや資源回収", 60.2, 10, "waste"],
  ["住宅・まちづくり", 58.2, 14, "housing"],
  ["障がい者福祉", 55.2, 11, "disability"],
  ["公園や緑地など「みどり」の事業", 55.1, 13, "green"],
  ["市民への情報提供や相談", 53.7, 16, "info"],
  ["子どもの教育", 53.4, 12, "education"],
  ["母子及び父子・児童福祉", 52.0, 15, "childcare"],
  ["環境保全(公害)", 51.9, 17, "env"],
  ["河川・湖沼などの整備", 48.8, 18, "river"],
  ["文化芸術の振興", 41.2, 19, "culture"],
  ["生涯学習など", 41.1, 20, "learning"],
  ["スポーツ・レクリエーション", 39.9, 21, "sports"],
  ["国際化推進", 33.3, 22, "global"],
];

/** 課題に対応する調査の項目。調査にない課題(市の財政、物価高)は null */
export function surveyOf(issueId: string) {
  const index = RANKING.findIndex((row) => row[3] === issueId);
  if (index < 0) return null;
  const [name, percent, lastRank] = RANKING[index];
  const rank = index + 1;
  const tag = tags.find((item) => item.rank === rank);
  return {
    name,
    percent,
    lastRank,
    rank,
    tagId: tag?.id ?? null,
    billCount: tag ? billsWithTag(tag.id).length : 0,
  };
}
