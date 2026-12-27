"""議決事件一覧表から読み取った結果を、氏名を外して会派名だけの形に直す。"""
import json, re, sys
# 氏名が会派名になっている2つの会派の、公式の表での書き方。氏名なので公開しない(.gitignore)
NAMES = json.load(open("tools/private-names.json", encoding="utf8"))
PARTY = [("自", "自由民主党"), ("民", "民主市民連合"), ("公", "公明党"), ("共", "日本共産党"),
         (NAMES["two"], "2人の会派※"), (NAMES["one"], "1人の会派※"), ("未来", "未来さっぽろ"), ("健康", "健康さっぽろ"),
         ("大地", "大地さっぽろ"), ("市民ネ", "市民ネットワーク北海道"), ("グリ", "グリッド札幌"), ("維新", "日本維新の会")]
SUB = [("自由民主党", 0), ("民主市民連合", 1), ("公明党", 2), ("日本共産党", 3), (NAMES["two"], 4), (NAMES["one"], 5), ("未来さっぽろ", 6),
       ("健康さっぽろ", 7), ("大地さっぽろ", 8), ("市民ネットワーク北海道", 9), ("グリッド札幌", 10), ("日本維新の会", 11)]
COM = ["総務", "財政市民", "文教", "厚生", "建設", "経済観光"]
Z = str.maketrans("０１２３４５６７８９", "0123456789")

def opposed(res):
    m = re.search(r"（([^（）]*)反対）", res)
    if not m: return []
    out = []
    for seg in m[1].split("、"):
        hit = [n for k, n in sorted(PARTY, key=lambda x: -len(x[0])) if seg.startswith(k)]
        assert hit, seg
        out.append(hit[0])
    return out

def date(s):
    m = re.match(r"8\.(\d+)\.(\d+?)(?=8\.|$|[^\d])", s.translate(Z))
    return m and f"2026-{int(m[1]):02}-{int(m[2]):02}"

rows = {}
for o in json.load(open(sys.argv[1], encoding="utf8")):
    com = o["com"].translate(Z)
    cd = re.match(r"8\.\d+\.\d{1,2}", com)
    names = re.sub(r"^8\.\d+\.\d{1,2}", "", com)
    if "予算特別" in names: c = ["予算特別委員会"]
    elif "決算特別" in names: c = ["決算特別委員会"]
    else: c = [x + "委員会" for x in COM if x in names]
    ds = re.findall(r"8\.\d+\.\d{1,2}?(?=8\.\d|[^\d]|$)", o["dec"].translate(Z))
    iso = lambda s: "2026-%02d-%02d" % tuple(int(x) for x in s.split(".")[1:])
    r = dict(committees=c, referred=iso(cd[0]) if cd and c else None,
             committeeDate=iso(ds[1]) if len(ds) > 1 and c else None, opposed=opposed(o["res"]),
             proposers=("全議員" if "全議員" in o["sub"] else [PARTY[i][1] for k, i in SUB if k in o["sub"]]))
    rows.setdefault("08-" + o["s"] + "|" + o["no"], r)
json.dump(rows, open(sys.argv[2], "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(rows))
