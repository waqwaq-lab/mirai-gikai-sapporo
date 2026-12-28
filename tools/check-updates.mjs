// 公式ページが前回から変わったかを調べる。先に build しておく(web/out からリンクを集めるため)。
//   node tools/check-updates.mjs         変わったページを表示する(記録は変えない)
//   node tools/check-updates.mjs --save  いまの状態を data/watch.json に記録する(確認と直しが済んだあと)
// 変わったかどうかの目印だけを記録し、ページの文章は保存しない。
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const out = new URL("../web/out/", import.meta.url);
const store = new URL("../data/watch.json", import.meta.url);
const SKIP = /github\.(com|io)|gikai\.team-mir\.ai|stream\.jfit|siteitosi\.jp|education\.dotsu\.co\.jp/; // 最後のものは、開くたびに中身が変わる報道のページ
const urls = new Set(["https://www.city.sapporo.jp/somu/pub-comment/index.html"]);
for (const f of readdirSync(out, { recursive: true }).map((x) => String(x).replaceAll("\\", "/"))) {
  if (!/^((bills\/)?index\.html|(issues|about)\/.*\.html)$/.test(f)) continue;
  for (const [, u] of readFileSync(new URL(f, out), "utf8").matchAll(/href="(https?:\/\/[^"#]+)/g)) {
    if (!SKIP.test(u)) urls.add(u.replaceAll("&amp;", "&"));
  }
}

const hash = (x) => createHash("sha256").update(x).digest("hex").slice(0, 16);
async function look(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) return { error: `HTTP ${res.status}` };
      const body = Buffer.from(await res.arrayBuffer());
      if (!/html/.test(res.headers.get("content-type") ?? "")) return { text: hash(body), links: [] };
      const html = body.toString("utf8").replace(/<(script|style|noscript)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, "");
      const links = [...new Set([...html.matchAll(/href="([^"#]+\.(?:pdf|html|xlsx?|csv|docx?))"/g)].map((m) => m[1]))].sort();
      return { text: hash(html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ")), links };
    } catch (e) {
      if (i === 2) return { error: String(e.message ?? e) };
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

const before = existsSync(store) ? JSON.parse(readFileSync(store, "utf8")) : { pages: {} };
const pages = {};
const list = [...urls].sort();
let changed = 0;
let failed = 0;
// 相手のサーバーに負担をかけないよう、同時に読むのは3つまでにして、間をあける
const found = new Map();
const queue = [...list];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      found.set(url, await look(url));
      await new Promise((r) => setTimeout(r, 300));
    }
  }),
);
for (const url of list) {
  const now = found.get(url);
  const old = before.pages[url];
  if (now.error) {
    failed++;
    console.log(`? 読めない ${url} (${now.error})`);
    if (old) pages[url] = old;
  } else {
    pages[url] = now;
    if (!old) console.log(`+ 初めて見る ${url}`);
    else if (old.text !== now.text || old.links.join() !== now.links.join()) {
      changed++;
      console.log(`! 変わった ${url}`);
      for (const l of now.links) if (!old.links.includes(l)) console.log(`    増えたリンク ${l}`);
      for (const l of old.links) if (!now.links.includes(l)) console.log(`    消えたリンク ${l}`);
    }
  }
}
console.log(`前回の記録 ${before.savedOn ?? "なし"}:${list.length}ページのうち、変わった${changed}、読めない${failed}`);
if (process.argv.includes("--save")) {
  const savedOn = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format();
  writeFileSync(store, `${JSON.stringify({ savedOn, pages }, null, 1)}\n`);
  console.log("data/watch.json に記録しました");
}
