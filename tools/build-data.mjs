// 公式資料から取り出した data/source と、解説文 data/articles から、画面用のデータを作る
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), "utf8"));
const source = read("source/bills.json");
const votes = read("source/votes.json");
const reasons = read("source/reasons.json");
const sessions = read("sessions.json");
const tags = read("tags.json");
const related = read("related.json");

const KIND = { 議案: "g", 諮問: "q", 意見書案: "i", 決議案: "k", 報告: "h" };
const PASSED = /^(可決|認定|同意|承認|剰余金処分を可決及び決算を認定)$/;
// 議案の種類。テーマ(市民意識調査の項目)とは別の絞り込みに使う
const TYPE_RULES = [
  ["opinion", /意見書|決議/],
  ["rule", /条例|業務規程/],
  ["people", /委員(任命|選任|推薦|候補者)|評価員選任|オンブズマン/],
  ["claim", /損害賠償|和解|訴えの提起|調停|審査請求/],
  ["contract", /契約|財産の(取得|処分)/],
  ["budget", /予算|決算|繰越計算書/],
  ["other", /./],
];

function parseArticles() {
  const out = new Map();
  for (const file of readdirSync(new URL("../data/articles/", import.meta.url))) {
    const prefix = file.replace(".txt", "");
    const text = readFileSync(new URL(`../data/articles/${file}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
    for (const block of text.split(/^@/m).slice(1)) {
      const [head, ...rest] = block.split("\n");
      const [key, tagText, star] = head.split("|").map((s) => s.trim());
      const body = rest.join("\n");
      const pick = (re) => body.match(re)?.[1].trim() ?? null;
      const id = `${prefix}-${key}`;
      if (out.has(id)) throw new Error(`解説が重複: ${id}`);
      const article = {
        tags: tagText.split(","),
        featured: star === "★",
        title: pick(/^T: (.*)$/m),
        summary: pick(/^S: (.*)$/m),
        normal: pick(/^N:\n([\s\S]*?)(?=^H:\n|(?![\s\S]))/m),
        hard: pick(/^H:\n([\s\S]*)/m),
      };
      if (!article.title || !article.summary || !article.normal) throw new Error(`解説の項目が足りない: ${id}`);
      out.set(id, article);
    }
  }
  return out;
}

// 「令和8年11月27日」→「2026-11-27」
const isoDate = (s) => {
  const m = s.match(/^令和(\d+)年(\d+)月(\d+)日$/);
  return m ? `${2018 + Number(m[1])}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : null;
};

const articles = parseArticles();
const used = new Set();
const bills = [];
for (const row of source) {
  const m = row.no.match(/^(議案|諮問|意見書案|決議案|報告)第(\d+)号$/);
  if (!m) continue; // 請願・陳情は対象外(サイトにも明記)
  const session = `r${Number(row.session.slice(0, 2))}-${row.session.slice(3)}`; // 「07-4t」→「r7-4t」
  const id = `${session}-${KIND[m[1]]}${m[2]}`;
  const vote = votes[`${row.session}|${row.no}`];
  if (!vote) throw new Error(`議決事件一覧表に無い: ${id}`);
  const result = row.result === "-" ? "" : row.result;
  const outcome = !result ? "report" : result === "否決" ? "rejected" : PASSED.test(result) ? "passed" : "answered";
  const article = articles.get(id);
  if (article) used.add(id);
  const reason = reasons[`${row.session}|${row.no}`] ?? null;
  bills.push({
    id, session, no: row.no, kind: m[1], name: row.title,
    title: article?.title ?? row.title,
    summary: article?.summary ?? reason ?? null,
    explained: Boolean(article),
    featured: article?.featured ?? false,
    tags: article?.tags ?? [], // 解説を書くまではテーマなし(画面には「解説は準備中」と出る)
    type: TYPE_RULES.find(([, re]) => re.test(`${row.no}${row.title}`))[0],
    submitted: isoDate(row.submitted), decided: isoDate(row.decided),
    result, outcome, ...vote,
    pdf: `https://www.city.sapporo.jp${row.pdf}`,
    reason, normal: article?.normal ?? null, hard: article?.hard ?? null,
  });
}
for (const id of articles.keys()) if (!used.has(id)) throw new Error(`議案の無い解説: ${id}`);
for (const b of bills) for (const t of b.tags) if (!tags.some((x) => x.id === t)) throw new Error(`知らないタグ ${t}: ${b.id}`);

const known = new Set(bills.map((b) => b.id));
for (const { label, billIds } of related) for (const id of billIds) if (!known.has(id)) throw new Error(`関連する議案が無い: ${label} ${id}`);
for (const s of sessions) if (!s.year) throw new Error(`年度が無い会期: ${s.slug}`);

const dir = new URL("../web/src/data/generated/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("bills.json", dir), `${JSON.stringify(bills, null, 1)}\n`);
writeFileSync(new URL("sessions.json", dir), `${JSON.stringify(sessions, null, 1)}\n`);
writeFileSync(new URL("related.json", dir), `${JSON.stringify(related, null, 1)}\n`);
writeFileSync(new URL("tags.json", dir), `${JSON.stringify(tags, null, 1)}\n`);
console.log(`議案 ${bills.length}件(解説あり ${used.size}件)`);
