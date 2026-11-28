# Ghép lời đọc thành đúng thứ khách thấy: câu gọi tên lá + lời Nguyệt, ý riêng ngay sau lá y_rieng.
# python -X utf8 render.py <repo> <run_dir> <subdir> <prefix> <out.md> <title> case1,case2,...
import json, re, sys, os
repo, run, sub, prefix, out, title, keys = sys.argv[1:8]
here = os.path.dirname(__file__)
cards = {c["slug"]: c for c in json.load(open(os.path.join(repo, "src/data/tarot_vi.json"), encoding="utf-8"))["cards"]}
vi = lambda c: re.sub(r"^Nữ Hoàng (?=\S)", "Hoàng Hậu ", c["name_vi"])
cases = json.load(open(os.path.join(here, "cases.json"), encoding="utf-8"))
POS = {"past_present_path": ["Quá khứ", "Hiện tại", "Hướng đi"], "situation_obstacle_advice": ["Tình huống", "Thử thách", "Lời khuyên"],
       "love_three": ["Cậu", "Người ấy", "Mối quan hệ"], "one": ["Thông điệp"]}
NAME = {"past_present_path": "Quá khứ – Hiện tại – Hướng đi", "situation_obstacle_advice": "Tình huống – Thử thách – Lời khuyên",
        "love_three": "Tình yêu, ba lá", "one": "Một lá"}
doc = [f"# {title}", ""]
for k in keys.split(","):
    cs = cases[k]; d = json.load(open(os.path.join(run, sub, f"{prefix}_{k}.json"), encoding="utf-8"))
    majors = [i for i, (s, _) in enumerate(cs["draws"]) if cards[s]["arcana"] == "major"]
    op = majors[0] if majors else len(cs["draws"]) - 1
    doc += [f"## {cs['q']}", "", f"*{NAME[cs['spread']]}*" + (" · có thẻ nhạy cảm tiền bạc" if cs.get("sensitive") else ""), ""]
    for i, (s, rev) in enumerate(cs["draws"]):
        c = cards[s]
        doc += [f"**{POS[cs['spread']][i]}: {vi(c)} ({c['name_en']}){', lá ngược' if rev else ''}.** {d['cards'][f'la_{i+1}']['speech']}", ""]
        if i == op: doc += [f"*Nguyệt nói riêng:* {d['opinion']}", ""]
open(out, "w", encoding="utf-8").write("\n".join(doc))
print("\n".join(doc))
