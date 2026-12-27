// 公開前の検算。1つでも合わなければ止まる
import { readFileSync } from "node:fs";
const read = (n) => JSON.parse(readFileSync(new URL(`../web/src/data/generated/${n}.json`, import.meta.url), "utf8"));
const bills = read("bills");
const sessions = read("sessions");
let bad = 0;
const ok = (cond, msg) => { console.log(`${cond ? "○" : "×"} ${msg}`); if (!cond) bad++; };

ok(new Set(bills.map((b) => b.id)).size === bills.length, "番号の重複がない");
for (const s of sessions.filter((x) => x.expected)) {
  for (const [kind, n] of Object.entries(s.expected)) {
    const got = bills.filter((b) => b.session === s.slug && b.kind === kind).length;
    ok(got === n, `${s.name} ${kind}: ${got}件(公式の議決件数 ${n}件)`);
  }
}
for (const s of sessions) {
  const rows = bills.filter((b) => b.session === s.slug);
  if (!rows.length) continue;
  const nos = (k) => rows.filter((b) => b.kind === k).map((b) => Number(b.no.match(/\d+/)[0])).sort((a, b) => a - b);
  ok(["議案", "意見書案", "報告"].every((k) => nos(k).every((n, i) => n === i + 1)), `${s.name} 番号に抜けがない`);
  ok(rows.every((b) => [b.submitted, b.decided].filter(Boolean).every((d) => d >= s.start && d <= s.end)), `${s.name} 日付が会期の中にある`);
}
ok(bills.every((b) => (b.outcome === "report") === !b.decided), "報告だけが議決なし");
ok(bills.filter((b) => b.outcome === "rejected").map((b) => b.id).join() === "r8-4t-i7", "否決は第4回の意見書案第7号だけ");
// さっぽろ市議会だよりNo.152「議決結果一覧 全体版」の×印と突き合わせる(第3回)
ok(bills.every((b) => b.explained), "すべての議案に解説がある");
const tagList = read("tags");
ok(bills.every((b) => b.tags.length > 0 && b.tags.every((t) => tagList.some((x) => x.id === t))), "すべての議案にテーマがある");
ok(tagList.filter((t) => t.rank).map((t) => t.rank).join() === Array.from({ length: 22 }, (_, i) => i + 1).join(), "調査の22項目が順位どおりにそろう");
// 令和7年の反対会派は、公式の議決事件一覧表を目で見た結果と突き合わせる
const X7 = { "r7-2t-i7": "2人の会派※", "r7-2t-i8": "日本共産党", "r7-3t-g1": "日本共産党", "r7-3t-g6": "日本共産党", "r7-3t-g7": "日本共産党", "r7-3t-g8": "日本共産党,1人の会派※,未来さっぽろ,市民ネットワーク北海道", "r7-3t-g15": "日本共産党", "r7-4t-g1": "日本共産党,健康さっぽろ,大地さっぽろ,市民ネットワーク北海道,日本維新の会", "r7-4t-g10": "日本共産党,健康さっぽろ,大地さっぽろ,市民ネットワーク北海道,日本維新の会", "r7-4t-g23": "日本共産党", "r7-4t-g26": "日本共産党" };
const got7 = Object.fromEntries(bills.filter((b) => b.session.startsWith("r7") && b.opposed.length).map((b) => [b.id, b.opposed.join()]));
ok(Object.keys(X7).length === Object.keys(got7).length && Object.entries(X7).every(([k, v]) => got7[k] === v), "令和7年の反対会派が、議決事件一覧表と一致する");
const X = { "日本共産党": ["g1", "g6", "g7", "g8", "g9", "g10", "g14", "g15", "g20", "g22", "g23"], "市民ネットワーク北海道": ["g1"], "自由民主党": ["i6"], "2人の会派※": ["i6"], "大地さっぽろ": ["i6"], "日本維新の会": ["i6"] };
const want = Object.entries(X).flatMap(([p, ids]) => ids.map((i) => `${p}:${i}`)).sort().join();
const got = bills.filter((b) => b.session === "r8-3t").flatMap((b) => b.opposed.map((p) => `${p}:${b.id.slice(6)}`)).sort().join();
ok(want === got, "第3回の反対会派が、市議会だよりの一覧と一致する");
// 解説に書いた金額の足し算
const sum = (a, t, m) => ok(a.reduce((x, y) => x + y, 0) === t, m);
sum([12077343, 1399677, 256336], 13733356, "第4回 議案1号の財源の合計(千円)");
sum([8650090, 4005000, -475000, 401266, 820000, 332000], 13733356, "第4回 議案1号の使い道の合計(千円)");
sum([940381, 850000, 783619], 2574000, "第4回 議案46号の財源の合計(千円)");
sum([948222209, 221100000, 87120000, 578012490], 1834454699, "消防ヘリの部品4件の合計(円)");
sum([72900, 72653, 40000, 26000], 211553, "第3回 議案8号の使い道の合計(千円)");
sum([2635, 2765, 1900], 7300, "令和8年第1回 議案46号(除雪費)の使い道の合計(百万円)");
sum([1756, 3644, 1900], 7300, "令和8年第1回 議案46号の財源の合計(百万円)");
sum([2492000, 787280, 656271, 30000], 3965551, "令和8年第2回 議案1号の財源の合計(千円)");
sum([22746000, 8797000, 4215000, 68000, 17000], 35843000, "令和8年第2回 議案5号の行き先の合計(千円)");
sum([9859000, 7387000, 4457000, 155000, 148000, 12000], 22018000, "令和7年第2回 議案3号の行き先の合計(千円)");
sum([500000, 254000, 45000, 32000, -236000], 595000, "令和7年第3回 議案8号の使い道の合計(千円)");
sum([5500000, 7768000, 1410000, 465000, 430000, 354000, 300000, 50000, 40000, 45000, 110000], 16472000, "令和7年第4回 議案32号の使い道の合計(千円)");
sum([5825094, 3000000, 108000, 75000, 13000], 9021094, "令和7年第4回 議案1号の使い道の合計(千円)");
ok(bills.every((b) => /^https:\/\/www\.city\.sapporo\.jp\/documents\/.+\.pdf$/.test(b.pdf)), "すべての議案に公式PDFへのリンクがある");
if (bad) { console.error(`${bad}項目が不合格`); process.exit(1); }
console.log("すべて合格");
