# Dựng system prompt đọc bài (READING_SYSTEM) và nội dung gửi đi giống hệt readAI.ts, cho các ca thử.
# python -X utf8 build.py <repo> <outdir>
import json, re, sys, os

repo, out = sys.argv[1], sys.argv[2]
src = open(os.path.join(repo, "src/lib/tarot/readAI.ts"), encoding="utf-8").read()

def tpl(name):
    m = re.search(r"const " + name + r" = `(.*?)`;", src, re.S)
    return m.group(1)

# ghép các mảnh prompt lồng nhau (VOICE, CARD_CRAFT, READING_TASK…) cho tới khi hết chỗ trống
system = tpl("READING_SYSTEM").replace("\\n", "\n")
while m := re.search(r"\$\{(\w+)\}", system):
    system = system.replace(m.group(0), tpl(m.group(1)))
os.makedirs(out, exist_ok=True)
open(os.path.join(out, "system_v0.txt"), "w", encoding="utf-8").write(system)

cards = json.load(open(os.path.join(repo, "src/data/tarot_vi.json"), encoding="utf-8"))["cards"]
by = {c["slug"]: c for c in cards}
def vi_name(c):
    return re.sub(r"^Nữ Hoàng (?=\S)", "Hoàng Hậu ", c["name_vi"])

TOPICS = [("tinh_cam", "tình cảm"), ("cong_viec", "công việc"), ("tai_chinh", "tài chính"), ("ban_than", "bản thân")]
POS = {
    "Thông điệp": "lời nhắn cho khách",
    "Quá khứ": "điều đã qua mà còn ảnh hưởng tới chuyện bây giờ",
    "Hiện tại": "điều đang diễn ra lúc này",
    "Hướng đi": "chuyện đang đi về đâu nếu cứ giữ như bây giờ",
    "Tình huống": "khách đang đứng ở đâu trong chuyện này",
    "Thử thách": "điều đang chắn ngang, làm khó khách",
    "Lời khuyên": "điều khách nên làm",
    "Cậu": "khách đang mang gì vào chuyện tình cảm này: cảm xúc, mong muốn",
    "Người ấy": "người kia đang ở đâu trong chuyện này, theo những gì lá cho thấy; không nói như thể đọc được suy nghĩ thật của họ",
    "Mối quan hệ": "điều đang có giữa hai người",
}
SPREADS = {
    "past_present_path": ("Quá khứ – Hiện tại – Hướng đi", ["Quá khứ", "Hiện tại", "Hướng đi"]),
    "situation_obstacle_advice": ("Tình huống – Thử thách – Lời khuyên", ["Tình huống", "Thử thách", "Lời khuyên"]),
    "love_three": ("Tình yêu, ba lá", ["Cậu", "Người ấy", "Mối quan hệ"]),
    "one": ("Một lá", ["Thông điệp"]),
}
SENS = {"money": "tiền bạc", "health": "sức khỏe", "legal": "pháp lý"}

def card_block(slug, rev, attrs):
    c = by[slug]; o = "nguoc" if rev else "xuoi"
    a = {**attrs, "ten": f"{vi_name(c)} ({c['name_en']})", "chieu": "ngược" if rev else "xuôi"}
    lines = [f"<la {' '.join(f'{k}=\"{v}\"' for k, v in a.items())}>",
             f"Tranh: {c['hinh_anh']}",
             f"Từ khóa: {', '.join(c['tu_khoa'][o])}",
             f"Nghĩa: {c['y_nghia'][o]}"]
    lines += [f"Nghĩa về {lbl}: {c['chu_de'][k][o]}" for k, lbl in TOPICS]
    lines += [f"Lời khuyên (viết bằng hình ảnh trong tranh; đừng chép, hãy nói ra việc thật tương ứng): {c['loi_khuyen'][o]}",
              f"Ghi chú của Nguyệt về lá này: {c['nguyet']}", "</la>"]
    return "\n".join(lines)

def content(q, spread, draws, sensitive=None):
    name, positions = SPREADS[spread]
    majors = [i for i, (s, _) in enumerate(draws) if by[s]["arcana"] == "major"]
    op = majors[0] if majors else len(draws) - 1
    parts = [f"<cau_hoi>{q}</cau_hoi>", f"<cach_trai>{name}</cach_trai>"]
    if sensitive: parts.append(f"<nhay_cam>{SENS[sensitive]}</nhay_cam>")
    blocks = []
    for i, (s, rev) in enumerate(draws):
        attrs = {"so": str(i + 1), "vi_tri": positions[i], "y_nghia_vi_tri": POS[positions[i]], "y_rieng": "co" if i == op else "khong"}
        if i > op: attrs["luc_y_rieng"] = "chua_lat"
        blocks.append(card_block(s, rev, attrs))
    return "\n".join(parts) + "\n\n" + "\n\n".join(blocks), op

CASES = json.load(open(os.path.join(os.path.dirname(__file__), "cases.json"), encoding="utf-8"))
for key, cs in CASES.items():
    text, op = content(cs["q"], cs["spread"], [tuple(x) for x in cs["draws"]], cs.get("sensitive"))
    open(os.path.join(out, f"case_{key}.txt"), "w", encoding="utf-8").write(text)
    n = len(cs["draws"])
    print(key, cs["spread"], "lá:", n, "y_rieng ở lá", op + 1, "ký tự:", len(text))
print("system chars", len(system))
