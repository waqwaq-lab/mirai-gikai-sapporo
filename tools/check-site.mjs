// 作ったサイト(web/out)の点検:内部リンク切れ、氏名の混入
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const out = new URL("../web/out/", import.meta.url);
const base = process.env.BASE_PATH ?? "";
const files = readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const names = process.argv.slice(2); // 混入していないか調べたい語
let bad = 0;
const seen = new Set();
let localOgp = 0;
for (const f of files) {
  const html = readFileSync(new URL(f.replaceAll("\\", "/"), out), "utf8");
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) seen.add(href);
  // SNSで送ったときの題名・説明・画像
  if (f !== "404.html") {
    if (["og:title", "og:description", "og:image"].some((k) => !new RegExp(`property="${k}" content="[^"]+"`).test(html))) { console.log(`× SNS用の設定がない: ${f}`); bad++; }
    if (/property="og:image" content="http:\/\/localhost/.test(html)) localOgp++;
  }
  for (const n of names) if (html.includes(n)) { console.log(`× ${n}: ${f}`); bad++; }
}
for (const href of seen) {
  const p = decodeURI(href.slice(base.length)).replace(/^\//, "");
  if (!existsSync(new URL(p === "" || p.endsWith("/") ? join(p, "index.html").replaceAll("\\", "/") : p, out))) { console.log(`× リンク切れ ${href}`); bad++; }
}
console.log(`${files.length}ページ、内部リンク${seen.size}種類、問題${bad}件`);
if (localOgp) console.log("公開の前に: web/src/config/site.ts の url が空なので、SNS用の画像の場所が仮のままです");
process.exit(bad ? 1 : 0);
