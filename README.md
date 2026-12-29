# わかる議会＠札幌市

札幌市議会で何が決まったかを、議案ごとにわかりやすく伝える、市民向けの非公式サイトです。

- これは政党チームみらいが運営しているものではありません。札幌市・札幌市議会の公式サイトでもありません。
- [みらい議会](https://gikai.team-mir.ai/)([ソースコード](https://github.com/team-mirai/mirai-gikai)、版 a2a6e41)を、2026年12月26日に札幌市議会用に改変したものです。ライセンスは [AGPL-3.0](./LICENSE) です。

## 本家との違い

- データベース(Supabase)を使わず、公式資料から作ったデータを読みます。できあがりは静的なファイルだけです。
- 衆議院・参議院の流れを、市議会の流れ(提出 → 委員会 → 本会議)に変えました。
- 「チームみらいの賛否」の代わりに、会派ごとの反対の記載を載せます。
- 議案のテーマを、札幌市の市民意識調査の22項目と、予算・水道などの4つに分けました。年度は別の絞り込みです。
- 暮らしの課題のページを足しました。市民意識調査の22項目を順位どおりに全部と、市の財政、物価高の24の課題です。公式資料による事実、AI・サイト作成者が考えた解決策の案、国や北海道に求めることを分けて示します。
- AIチャット、AIインタビュー、管理画面、利用者の計測は外しました。
- 名称、ロゴ、色を変えました([Fork ガイドライン](./FORK_GUIDELINES.md))。

## 動かし方

```bash
npx pnpm@10.34.9 install
npx pnpm@10.34.9 build            # データ作成 → 検算 → web/out に書き出し
node tools/check-site.mjs         # 内部リンクの点検
```

サブフォルダに置くときは `BASE_PATH=/リポジトリ名` を付けて build します。

## 内容の直し方

| 直すもの | 場所 |
|---|---|
| 議案の題名と説明 | `data/articles/会期.txt` |
| 会期の日程、年度、公式の件数 | `data/sessions.json` |
| テーマ(調査の22項目+4つ) | `data/tags.json`(`rank` は調査の順位) |
| 同じ事業の議案のつながり | `data/related.json` |
| 暮らしの課題 | `web/src/features/issues/issues.ts` |
| トップ(帯、更新の表示、本日の市議会、24の課題の一覧) | `web/src/app/page.tsx` |
| 議案(`/bills/`。検索と一覧、これまでの会期) | `web/src/app/bills/page.tsx` |
| 調査の順位表と課題の説明(`/issues/`) | `web/src/app/issues/page.tsx`、`web/src/features/issues/survey-ranking.tsx` |
| 課題ごとのページ(`/issues/課題のid/`) | `web/src/app/issues/[id]/page.tsx` |
| 意見募集の締め切り | `web/src/features/issues/issues.ts` の `comments`(過ぎると画面から自動で消える。募集の一覧は https://www.city.sapporo.jp/somu/pub-comment/index.html ) |
| 市民意識調査の順位と割合 | `web/src/features/issues/survey.ts` |
| 検索での言いかえ(「ゴミ」と「ごみ」など) | `web/src/features/bills/shared/utils/search-bills.ts` の `SAME_WORDS` |
| 更新の記録(`/updates/`。いちばん上がトップにも出る) | `web/src/config/updates.ts` |
| 前回から変わった公式ページを調べる | build のあとに `node tools/check-updates.mjs`。直し終えたら `--save` で `data/watch.json` に記録 |
| 確認日、リンク、ソースコードの公開先 | `web/src/config/site.ts` |
| 公式資料から取り出したもの | `data/source/`(議案一覧、会派の賛否、提案理由) |

個人の名前は、データにも説明にも入れません。氏名が会派名になっている会派は「2人の会派※」「1人の会派※」と書きます。

解説は1件ごとに `@番号 | テーマ | ★` で始めます。最初のテーマがいちばん近いものです。★を付けた議案は、「議案をみる」のテーマの「身近な議案」のボタンで出ます。付けるのは、市民が受け取るお金や払うお金、使うサービス、手続きが変わる、議決された議案だけです(意見書、報告、市役所の中のお金・人事、運営する団体を決めるだけの議案には付けません)。解説のない議案は、画面に「解説は準備中」と出ます(今は `tools/check-data.mjs` が全件に解説があることを求めます)。

令和7年の会派の賛否は、公式の議決事件一覧表のPDFから読み取りました。第2回定例会だけは表の形で読めないため、文字の位置から1件ずつ書き写しています。

## 公開するとき

`web/src/config/site.ts` に、次の2つを必ず入れます。

- `sourceRepo`:この版のソースコードの公開先(AGPL-3.0 第13条)
- `url`:公開するアドレス(例 `https://例.github.io/リポジトリ名/`)。空のままだと、SNSで送ったときに画像が出ません

### SNS用の画像

画像は `web/public/img/ogp.png`(1200×630)、元は `tools/ogp/ogp.html` です。元を直したら、Edge か Chrome の `--headless=new --hide-scrollbars --window-size=1200,630 --screenshot=出力先` で撮り直します。中央の正方形だけに切り取られることがあるので、文字は真ん中に置きます。題名と説明は、各ページの `title` と `description` から自動で付きます。
