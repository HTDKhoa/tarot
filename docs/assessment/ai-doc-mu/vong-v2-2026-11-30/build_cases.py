"""Dựng đầu vào đọc bài giống hệt readAI.ts (system + nội dung khách) cho ba ca lá cố định.
python -X utf8 build_cases.py <readAI.ts> <thư mục ra>
Và:  python -X utf8 build_cases.py render <thư mục vòng>   (ghép JSON của người viết thành lời khách thấy)
"""
import json, os, re, sys

ROOT = r"E:\Web\tarot"
DATA = json.load(open(os.path.join(ROOT, "src", "data", "tarot_vi.json"), encoding="utf-8"))["cards"]
BY_SLUG = {c["slug"]: c for c in DATA}
TOPICS = [("tinh_cam", "Tình cảm"), ("cong_viec", "Công việc"), ("tai_chinh", "Tài chính"), ("ban_than", "Bản thân")]
DIR = {"xuoi": "xuôi", "nguoc": "ngược"}
SPREADS = {
    "past_present_path": ("Quá khứ – Hiện tại – Hướng đi", ["Quá khứ", "Hiện tại", "Hướng đi"]),
    "situation_obstacle_advice": ("Tình huống – Thử thách – Lời khuyên", ["Tình huống", "Thử thách", "Lời khuyên"]),
}
CASES = [
    ("Tháng này mình nên tập trung vào việc gì?", "past_present_path",
     [("knight-of-swords", False), ("four-of-pentacles", True), ("eight-of-cups", False)]),
    ("Mình với người yêu cãi nhau suốt vì chuyện tiêu tiền, mình có nên nói thẳng với người ấy không?", "situation_obstacle_advice",
     [("two-of-cups", True), ("five-of-wands", False), ("temperance", False)]),
    ("Mình muốn học lại vẽ nhưng sợ không đủ thời gian và vẽ xấu, có nên bắt đầu không?", "past_present_path",
     [("page-of-pentacles", True), ("the-hermit", False), ("three-of-wands", False)]),
]


def vi_name(c):
    if c["slug"] == "the-empress":
        return "Nữ Hoàng"
    return re.sub(r"^Nữ Hoàng (?=\S)", "Hoàng Hậu ", c["name_vi"])


def system_prompt(ts):
    src = open(ts, encoding="utf-8").read()
    def lit(name):
        m = re.search(r"const " + name + r" = `(.*?)`;", src, re.S)
        return m.group(1)
    voice, craft = lit("VOICE"), lit("CARD_CRAFT")
    return lit("READING_SYSTEM").replace("${VOICE}", voice).replace("${CARD_CRAFT}", craft)


def position_meaning(ts):
    src = open(ts, encoding="utf-8").read()
    block = re.search(r"const POSITION_MEANING[^{]*\{(.*?)\n\};", src, re.S).group(1)
    return dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', block))


def card_block(c, rev, attrs):
    o = "nguoc" if rev else "xuoi"
    a = dict(attrs)
    a["ten"] = f"{vi_name(c)} ({c['name_en']})"
    a["chieu"] = DIR[o]
    head = " ".join(f'{k}="{v}"' for k, v in a.items())
    lines = [f"<la {head}>", f"Tranh: {c['hinh_anh']}", f"Từ khóa: {', '.join(c['tu_khoa'][o])}", f"Nghĩa: {c['y_nghia'][o]}"]
    lines += [f"Nghĩa về {label.lower()}: {c['chu_de'][t][o]}" for t, label in TOPICS]
    lines += [f"Lời khuyên (viết bằng hình ảnh trong tranh; đừng chép, hãy nói ra việc thật tương ứng): {c['loi_khuyen'][o]}",
              f"Ghi chú của Nguyệt về lá này: {c['nguyet']}", "</la>"]
    return "\n".join(lines)


def opinion_index(cards):
    for i, (c, _) in enumerate(cards):
        if c["arcana"] == "major":
            return i
    return len(cards) - 1


def build(ts, out):
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "system.txt"), "w", encoding="utf-8").write(system_prompt(ts))
    pm = position_meaning(ts)
    for k, (q, sp, picks) in enumerate(CASES, 1):
        name, pos = SPREADS[sp]
        cards = [(BY_SLUG[s], r) for s, r in picks]
        oi = opinion_index(cards)
        parts = [f"<cau_hoi>{q}</cau_hoi>", f"<cach_trai>{name}</cach_trai>"]
        for i, (c, r) in enumerate(cards):
            attrs = {"so": str(i + 1), "vi_tri": pos[i], "y_nghia_vi_tri": pm.get(pos[i], pos[i]), "y_rieng": "co" if i == oi else "khong"}
            if i > oi:
                attrs["luc_y_rieng"] = "chua_lat"
            parts.append(card_block(c, r, attrs))
        open(os.path.join(out, f"ca{k}_input.txt"), "w", encoding="utf-8").write("\n\n".join(parts))
    print("ok", out)


def render(d):
    """Ghép JSON người viết ra thành lời khách thấy (dòng gọi tên lá + speech, ý riêng sau lá y_rieng)."""
    for k, (q, sp, picks) in enumerate(CASES, 1):
        p = os.path.join(d, f"ca{k}_output.json")
        if not os.path.exists(p):
            continue
        raw = open(p, encoding="utf-8").read()
        j = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        name, pos = SPREADS[sp]
        cards = [(BY_SLUG[s], r) for s, r in picks]
        oi = opinion_index(cards)
        out = [f"Câu hỏi: {q}", f"Cách trải: {name}", ""]
        for i, (c, r) in enumerate(cards):
            sp_ = j["cards"][f"la_{i + 1}"]["speech"]
            out.append(f"{pos[i]}: {vi_name(c)} ({c['name_en']}){', lá ngược' if r else ''}. {sp_}")
            if i == oi:
                out.append(f"[Ý riêng] {j['opinion']}")
            out.append("")
        words = sum(len(j["cards"][f"la_{i + 1}"]["speech"].split()) for i in range(len(cards)))
        out.append(f"(tổng số chữ lời về các lá: {words})")
        open(os.path.join(d, f"ca{k}_khach_thay.txt"), "w", encoding="utf-8").write("\n".join(out))
    print("rendered", d)


if __name__ == "__main__":
    if sys.argv[1] == "render":
        render(sys.argv[2])
    else:
        build(sys.argv[1], sys.argv[2])
