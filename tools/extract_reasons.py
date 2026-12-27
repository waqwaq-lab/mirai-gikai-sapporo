"""議案PDFから取り出した文字(.txt)の「(理由)」の段落を集める。使い方: python extract_reasons.py <txtのフォルダ>"""
import json, os, re, sys
B = json.load(open("data/source/bills.json", encoding="utf8")); out = {}
for b in B:
    if not b["pdf"]: continue
    p = f"{sys.argv[1]}/{b['session']}_{os.path.basename(b['pdf'])[:-4]}.txt"
    if not os.path.exists(p): continue
    t = re.sub(r"[\s\u200b\u3000\u202a-\u202e\u2066-\u2069]+", "", open(p, encoding="utf8").read())
    t = re.sub(r"--p\d+", "", t)
    m = re.search(r"（理由）(.{5,600}?)本案を提出する。", t)
    if m: out[b["session"] + "|" + b["no"]] = m[1] + "本案を提出する。"
json.dump(out, open("data/source/reasons.json", "w", encoding="utf8"), ensure_ascii=False, indent=1); print(len(out))
