export const SITE = {
  name: "わかる議会＠札幌市",
  description:
    "札幌市議会で何が決まったかを、議案ごとにわかりやすく伝える市民向けの非公式サイトです。",
  /** 資料を確かめた日 */
  checkedOn: "2026-12-27",
  /**
   * 公開するアドレス(フォルダ名まで。最後は / )。SNS用の画像の場所に使う。
   * 公開するときは必ず入れる。環境変数 SITE_URL でも指定できる
   */
  url: (process.env.SITE_URL ??
    "https://waqwaq-lab.github.io/mirai-gikai-sapporo/") as string | null,
  /** この版のソースコードの公開先。AGPL-3.0 により、公開するときは必ず入れる */
  sourceRepo: "https://github.com/waqwaq-lab/mirai-gikai-sapporo" as
    | string
    | null,
  upstreamSite: "https://gikai.team-mir.ai/",
  upstreamRepo: "https://github.com/team-mirai/mirai-gikai",
  budgetView: "https://waqwaq-lab.github.io/sapporo-yosan-view/",
} as const;

const GIKAI = "https://www.city.sapporo.jp/gikai/s345";

export const OFFICIAL = {
  billList: `${GIKAI}/210390.html`,
  results: `${GIKAI}/5907.html`,
  schedule: `${GIKAI}/5900.html`,
  minutes: `${GIKAI}/5901.html`,
  opinions: `${GIKAI}/5898.html`,
  dayori: `${GIKAI}/241375.html`,
  petitions: `${GIKAI}/5903.html`,
  video: "https://sapporo-city.stream.jfit.co.jp/",
  budget: "https://www.city.sapporo.jp/s023/207736.html",
  budget2025: "https://www.city.sapporo.jp/s023/198660.html",
  budget2024: "https://www.city.sapporo.jp/s023/189360.html",
} as const;
