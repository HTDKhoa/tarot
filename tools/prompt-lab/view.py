# In lời đọc của Sonnet và Haiku cạnh nhau theo ca, kèm các phép kiểm máy.
# python -X utf8 view.py <run_dir> <round> [haiku|sonnet|both]
import json, re, sys, os, glob

run, rnd = sys.argv[1], sys.argv[2]
who = sys.argv[3] if len(sys.argv) > 3 else "both"
BAD_ADDR = re.compile(r"(?<!\w)(bạn(?! bè)|tôi|chúng ta|nhà mình)(?!\w)", re.I)
REV = re.compile(r"(?<!\w)(xuôi|ngược|thuận)(?!\w)", re.I)

def words(t): return len(re.findall(r"\w+", t))
def first_sentence(t): return re.split(r"(?<=[.?!…])\s+", t.strip())[0]

def check(texts):
    q = sum(t.count("?") for t in texts)
    hmm = sum(len(re.findall(r"\bHmm\b", t)) for t in texts)
    return q, hmm

cases = sorted({os.path.basename(p)[len("case_"):-4] for p in glob.glob(os.path.join(run, "case_*.txt"))})
for key in cases:
    print("=" * 100); print("CA", key)
    for m in (["sonnet", "haiku"] if who == "both" else [who]):
        p = os.path.join(run, rnd, f"{m}_{key}.json")
        if m == "sonnet" and not os.path.exists(p):
            p = os.path.join(run, "sonnet_ref", f"sonnet_{key}.json")
        if not os.path.exists(p): print(f"--- {m}: (chưa có)"); continue
        try: d = json.load(open(p, encoding="utf-8"))
        except Exception as e: print(f"--- {m}: JSON hỏng {e}"); continue
        cards = d["cards"]; keys = sorted(cards, key=lambda k: int(k.split("_")[1]))
        texts = [cards[k]["speech"] for k in keys] + [d["opinion"]]
        q, hmm = check(texts)
        print(f"--- {m.upper()}  | câu hỏi: {q}  Hmm: {hmm}")
        for k in keys:
            c = cards[k]; s = c["speech"]; fs = first_sentence(s)
            flags = []
            if words(fs) >= 15: flags.append(f"câu đầu {words(fs)} chữ")
            if REV.search(fs): flags.append("câu đầu nhắc chiều")
            if BAD_ADDR.search(s): flags.append("xưng sai: " + BAD_ADDR.search(s).group(0))
            if not 35 <= words(s) <= 85: flags.append(f"{words(s)} chữ")
            print(f"  [{k}] hoi={c['hoi']} {('⚠ ' + '; '.join(flags)) if flags else ''}")
            print(f"     nghia: {c['nghia']}")
            print(f"     ap_vao: {c['ap_vao']}")
            print(f"     » {s}")
        o = d["opinion"]
        print(f"  [opinion] {'⚠ xưng sai' if BAD_ADDR.search(o) else ''}\n     » {o}")
