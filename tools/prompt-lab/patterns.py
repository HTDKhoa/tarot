# Đếm các khuôn văn mà chủ dự án chỉ ra, theo từng bản prompt. python -X utf8 patterns.py <repo> <run_dir> label=subdir/prefix ...
import json, re, sys, os, statistics as st
repo, run = sys.argv[1], sys.argv[2]
specs = [a.split("=") for a in sys.argv[3:]]
here = os.path.dirname(__file__)
cards = {c["slug"]: c for c in json.load(open(os.path.join(repo, "src/data/tarot_vi.json"), encoding="utf-8"))["cards"]}
cases = json.load(open(os.path.join(here, "cases.json"), encoding="utf-8"))

PAT = {
    "đối lập không phải/hẳn…mà": r"không (?:phải|hẳn)[^.?!…]{1,60}?,?\s*mà\s",
    "không cần…chỉ cần": r"không cần[^.?!…]{1,50}?chỉ cần",
    "mở bằng nhận định chung": r"(?:^|[.?!…]\s+)(?:Có những lúc|Đôi khi|Điều quan trọng|Ai mà chẳng|Người ta thường)",
    "Ta nghĩ/Ta thấy": r"(?:^|[.?!…,]\s*)Ta (?:nghĩ|thấy)",
    "so sánh 'như'": r"(?<!\w)(?:như thể|như là|giống như|như)(?!\w)(?! vậy| thế| bây giờ| cũ| nhau)",
    "Nguyệt kể cảm xúc về lá": r"[Tt]a (?:thích|thương|ngại|ghét|mềm lòng|quen|sợ) (?:lá|vị|đứa|người|chàng|cô|lắm|nó)",
    "nhắc Bấc": r"Bấc",
    "câu rào đón": r"(?:chỉ (?:là )?(?:đoán|phỏng đoán)|chưa biết hết|cậu (?:rõ|hiểu)[^.?!…]{0,12}hơn ta|cậu mới là người)",
    "chữ đoán": r"đoán",
}
def words(t): return len(re.findall(r"\w+", t))
def note_copy(text, slug):
    note = cards[slug]["nguyet"].lower(); w = re.findall(r"\w+", text.lower())
    best = 0
    for i in range(len(w)):
        for j in range(i + 4, min(len(w), i + 25) + 1):
            if " ".join(w[i:j]) in " ".join(re.findall(r"\w+", note)): best = max(best, j - i)
            else: break
    return best

rows = []
for label, path in specs:
    sub, prefix = path.split("/")
    agg = {k: 0 for k in PAT}; agg.update(q=0, copy6=0, n=0); spreadcv = []; openings = []
    for key, cs in cases.items():
        p = os.path.join(run, sub, f"{prefix}_{key}.json")
        if not os.path.exists(p): continue
        try: d = json.load(open(p, encoding="utf-8"))
        except Exception:
            s = open(p, encoding="utf-8").read().strip() + "}"; d = json.loads(s)
            if "opinion" in d["cards"]: d["opinion"] = d["cards"].pop("opinion")
        agg["n"] += 1
        speeches = [d["cards"][f"la_{i+1}"]["speech"] for i in range(len(cs["draws"]))]
        allt = " ".join(speeches + [d["opinion"]])
        for k, r in PAT.items(): agg[k] += len(re.findall(r, allt))
        agg["q"] += allt.count("?")
        for (slug, _), sp in zip(cs["draws"], speeches):
            if note_copy(sp, slug) >= 6: agg["copy6"] += 1
            openings.append(" ".join(sp.split()[:2]))
        if len(speeches) > 1:
            lens = [words(s) for s in speeches]; spreadcv.append(st.pstdev(lens) / st.mean(lens))
    n = agg["n"] or 1
    rows.append((label, agg, n, (sum(spreadcv) / len(spreadcv)) if spreadcv else 0, openings))

keys = list(PAT) + ["q", "copy6"]
names = {"q": "câu hỏi", "copy6": "lá chép ≥6 chữ từ ghi chú"}
print("trung bình mỗi bàn".ljust(34) + "".join(f"{l:>10}" for l, *_ in rows))
for k in keys:
    print(names.get(k, k).ljust(34) + "".join(f"{a[k] / n:>10.2f}" for _, a, n, *_ in rows))
print("độ chênh dài giữa các lá (CV)".ljust(34) + "".join(f"{cv:>10.2f}" for *_, cv, _ in rows))
print("số bàn".ljust(34) + "".join(f"{n:>10}" for _, _, n, *_ in rows))
for l, *_, op in rows: print(l, "mở lá bằng:", "; ".join(op))
