import { routes } from "@/lib/routes";

export type Update = {
  /** 公開した日(YYYY-MM-DD) */
  on: string;
  /** トップにも出る1文 */
  title: string;
  /** 変えたこと。変えたページがあれば href を付ける */
  items: { text: string; href?: string }[];
};

/** 更新の記録。新しいものを上に足す。変更がなかった月も「変更なし」と書く */
export const UPDATES: [Update, ...Update[]] = [
  {
    on: "2026-12-28",
    title: "毎月の確認と、更新の記録を始めました",
    items: [
      {
        text: "月に1回、公式資料を確かめて、結果をこのページに載せることにしました。",
      },
    ],
  },
  {
    on: "2026-12-27",
    title: "サイトを公開しました",
    items: [
      {
        text: "2025年4月から2026年12月までの議案など341件の説明を載せました。",
        href: routes.billsList(),
      },
      {
        text: "暮らしの24の課題を載せました。",
        href: routes.issueList(),
      },
    ],
  },
];
