/**
 * 市民の言い方を、このサイトで使っている言い方にそろえる。
 *
 * 検索語と文章の両方に同じ置きかえをするので、どちらの言い方でも見つかる。
 * ひらがなとカタカナは一律にはそろえない(「バス」で「延ばす」が出るため)。
 */
const SAME_WORDS: [RegExp, string][] = [
  [/ゴミ/g, "ごみ"],
  [/子供|こども/g, "子ども"],
  [/障害/g, "障がい"],
  [/国保/g, "国民健康保険"],
  [/お年寄り|老人/g, "高齢者"],
  [/保育園/g, "保育所"],
  // 「札幌市電子〜」などを路面電車と読まない
  [/市電(?![子話気力])/g, "路面電車"],
  [/値上げ|引上げ/g, "引き上げ"],
  [/空家/g, "空き家"],
  [/雪かき/g, "除雪"],
  [/自治会/g, "町内会"],
  // 会社名の「タクマ」は熊と読まない
  [/ヒグマ|熊|(?<!タ)クマ/g, "ヒグマ"],
];

/** 全角と半角、大文字と小文字、空白、言い方の違いをなくす */
export function normalize(text: string): string {
  const base = text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
  return SAME_WORDS.reduce((acc, [from, to]) => acc.replace(from, to), base);
}

/** 検索語を空白で区切る。すべての語を含むものを探す */
export const toWords = (query: string) =>
  query.normalize("NFKC").split(/\s+/).map(normalize).filter(Boolean);

export type SearchRow<T> = { item: T; main: string; body: string };

/** 先に文章をそろえておき、入力のたびの検索を軽くする */
export const toSearchRow = <T>(
  item: T,
  main: (string | null | undefined)[],
  body: (string | null | undefined)[]
): SearchRow<T> => ({
  item,
  main: normalize(main.filter(Boolean).join("|")),
  body: normalize(body.filter(Boolean).join("|")),
});

/**
 * 題名・要約・テーマ名(main)と、説明の本文(body)から探す。
 * main だけで全部の語が見つかるものを先に並べる。検索語が空なら全件を返す。
 */
export function searchRows<T>(
  rows: readonly SearchRow<T>[],
  query: string
): { item: T; onlyInBody: boolean }[] {
  const words = toWords(query);
  const inMain: { item: T; onlyInBody: boolean }[] = [];
  const inBody: { item: T; onlyInBody: boolean }[] = [];
  for (const { item, main, body } of rows) {
    if (words.every((word) => main.includes(word))) {
      inMain.push({ item, onlyInBody: false });
    } else if (
      words.every((word) => main.includes(word) || body.includes(word))
    ) {
      inBody.push({ item, onlyInBody: true });
    }
  }
  return [...inMain, ...inBody];
}
