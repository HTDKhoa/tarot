"""Tạo prompt và đầu vào cho vòng thử đối đáp (docs/KE_HOACH_DOI_DAP.md, bước "Thử trước khi viết code").

Giọng Nguyệt (VOICE) và các đoạn "Nói cho rõ", câu chủ nhà lấy nguyên từ src/lib/tarot/readAI.ts,
phần mới nằm ở phan-doc-bai.txt và phan-luot-go.txt. Đầu vào mỗi bàn dựng theo đúng header() và cardBlock() của readAI.ts.
Lá rút bằng secrets (như crypto RNG của draw.ts), lưu vào ban.json; chạy lại thì dùng lại lá đã rút.
"""
import json
import re
import secrets
from pathlib import Path

GOC = Path(__file__).resolve().parents[3]
DAY = Path(__file__).resolve().parent
READ_AI = (GOC / "src/lib/tarot/readAI.ts").read_text(encoding="utf-8")
CARDS = json.loads((GOC / "src/data/tarot_vi.json").read_text(encoding="utf-8"))["cards"]
BY_EN = {c["name_en"]: c for c in CARDS}


def literal(name: str) -> str:
    m = re.search(rf"const {name} = `(.*?)`;", READ_AI, re.S)
    assert m, name
    return m.group(1)


VOICE = literal("VOICE")
CRAFT = literal("CARD_CRAFT")
noi_cho_ro = CRAFT[CRAFT.index("Nói cho rõ:") : CRAFT.index("Hỏi ngược khách:")].rstrip()
mo = "Mấy câu chủ nhà viết lại cho tự nhiên (học cách nói, đừng chép):\n"
cau_chu_nha = CRAFT[CRAFT.index(mo) + len(mo) : CRAFT.index("\n\nVí dụ một lá")].rstrip()



def viet_prompt() -> None:
    phan_doc = (DAY / "phan-doc-bai.txt").read_text(encoding="utf-8")
    phan_doc = phan_doc.replace("{{NOI_CHO_RO}}", noi_cho_ro).replace("{{CAU_CHU_NHA}}", cau_chu_nha)
    (DAY / "prompt-doc-bai.txt").write_text(VOICE + "\n\n" + phan_doc, encoding="utf-8")
    (DAY / "prompt-luot-go.txt").write_text(VOICE + "\n\n" + (DAY / "phan-luot-go.txt").read_text(encoding="utf-8"), encoding="utf-8")

TOPICS = {"tinh_cam": "Tình cảm", "cong_viec": "Công việc", "tai_chinh": "Tài chính", "ban_than": "Bản thân"}
POSITION_MEANING = {
    "Quá khứ": "điều đã qua mà còn ảnh hưởng tới chuyện bây giờ",
    "Hiện tại": "điều đang diễn ra lúc này",
    "Hướng đi": "chuyện đang đi về đâu nếu cứ giữ như bây giờ",
    "Tình huống": "khách đang đứng ở đâu trong chuyện này",
    "Thử thách": "điều đang chắn ngang, làm khó khách",
    "Lời khuyên": "điều khách nên làm",
    "Cậu": "khách đang mang gì vào chuyện tình cảm này: cảm xúc, mong muốn",
    "Người ấy": "người kia đang nghĩ gì, cảm thấy gì trong chuyện này, theo những gì lá cho thấy",
    "Mối quan hệ": "điều đang có giữa hai người",
    "Điều nối hai người": "điều đang giữ hai người với nhau",
    "Điều cản trở": "điều đang cản hai người",
    "Gốc rễ": "điều nằm sâu bên dưới, gốc của chuyện",
    "Quá khứ gần": "điều vừa qua, đang lùi dần",
    "Điều có thể đến": "điều khách đang hướng tới hay có thể đạt được",
    "Tương lai gần": "điều sắp tới trong ít lâu nữa, không nói mốc thời gian",
    "Bản thân": "khách đang nhìn mình trong chuyện này thế nào",
    "Người và việc quanh cậu": "người xung quanh và hoàn cảnh bên ngoài",
    "Hy vọng và nỗi sợ": "điều khách mong và điều khách sợ, hai thứ thường dính vào nhau",
    "Kết cục": "chuyện sẽ đi tới đâu nếu khách giữ hướng như bây giờ",
}
SPREADS = {
    "past_present_path": ("Quá khứ – Hiện tại – Hướng đi", ["Quá khứ", "Hiện tại", "Hướng đi"]),
    "situation_obstacle_advice": ("Tình huống – Thử thách – Lời khuyên", ["Tình huống", "Thử thách", "Lời khuyên"]),
    "love_three": ("Tình yêu, ba lá", ["Cậu", "Người ấy", "Mối quan hệ"]),
    "love_five": ("Tình yêu, năm lá", ["Cậu", "Người ấy", "Điều nối hai người", "Điều cản trở", "Hướng đi"]),
    "celtic_cross": ("Thập tự Celtic", ["Hiện tại", "Thử thách", "Gốc rễ", "Quá khứ gần", "Điều có thể đến", "Tương lai gần", "Bản thân", "Người và việc quanh cậu", "Hy vọng và nỗi sợ", "Kết cục"]),
}
TRAN = {"past_present_path": 2, "situation_obstacle_advice": 2, "love_three": 2, "love_five": 2, "celtic_cross": 3}
CAM_DUNG = {"Hướng đi", "Lời khuyên", "Kết cục"}
DANG_SO = {BY_EN[n]["id"] for n in ["Death", "The Tower", "The Devil", "Three of Swords", "Nine of Swords", "Ten of Swords"]}
# lá đã dùng làm ví dụ trong prompt (phan-doc-bai.txt, CARD_CRAFT, mau_giong): không rút, để ví dụ không làm đẹp giả
LOAI = {BY_EN[n]["id"] for n in ["Seven of Cups", "Four of Pentacles", "Two of Swords", "Six of Swords", "Two of Pentacles", "Seven of Pentacles", "Nine of Wands", "Five of Cups", "The Moon", "The Fool"]}

BAN = [
    {"so": 1, "spread": "situation_obstacle_advice", "khach": "hop_tac",
     "cau_hoi": "Em làm thiết kế ở công ty quảng cáo được 3 năm. Sếp mới về hay bắt bẻ, em có nên xin chuyển sang phòng khác không?",
     "boi_canh": "Nguyệt hỏi thêm: Phòng cậu muốn chuyển sang đã nói gì với cậu chưa? Khách đáp: Chưa, em mới hỏi thăm thôi."},
    {"so": 2, "spread": "past_present_path", "khach": "khong_dung",
     "cau_hoi": "Mẹ mình với mình dạo này cãi nhau suốt vì chuyện mình chưa lấy chồng. Chuyện này rồi sẽ ra sao?"},
    {"so": 3, "spread": "love_three", "khach": "ngat_loi", "ep_dang_so": True,
     "cau_hoi": "Mình với người ấy quen qua app được 2 tháng, gặp ngoài đời 3 lần rồi. Người ấy có nghiêm túc với mình không?"},
    {"so": 4, "spread": "love_five", "khach": "kiem_loi",
     "cau_hoi": "Tụi mình yêu nhau 4 năm, đang tính chuyện cưới nhưng hay giận nhau vì tiền bạc. Tụi mình có đi tiếp được không?"},
    {"so": 5, "spread": "celtic_cross", "khach": "tron", "ep_dang_so": True,
     "cau_hoi": "Mình 27 tuổi, đang tính bỏ việc ngân hàng để đi học lại ngành tâm lý. Con đường này sẽ thế nào?",
     "boi_canh": "Nguyệt hỏi thêm: Cậu đã tìm hiểu trường nào chưa, hay mới là ý định? Khách đáp: Mình đã nộp hồ sơ một trường rồi, đang chờ."},
]


def rut(n: int, ep: bool) -> list[dict]:
    pool = [c["id"] for c in CARDS if c["id"] not in LOAI]
    out: list[dict] = []
    while len(out) < n:
        cid = pool.pop(secrets.randbelow(len(pool)))
        out.append({"cardId": cid, "reversed": secrets.randbelow(10_000) < 3500})
    if ep and not any(d["cardId"] in DANG_SO for d in out):
        so = sorted(DANG_SO - {d["cardId"] for d in out})
        out[secrets.randbelow(n)] = {"cardId": so[secrets.randbelow(len(so))], "reversed": secrets.randbelow(10_000) < 3500}
    return out


def card_block(d: dict, attrs: dict) -> str:
    c = CARDS[d["cardId"]]
    assert c["id"] == d["cardId"]
    o = "nguoc" if d["reversed"] else "xuoi"
    a = {**attrs, "ten": f'{c["name_vi"]} ({c["name_en"]})', "chieu": "ngược" if d["reversed"] else "xuôi"}
    return "\n".join([
        "<la " + " ".join(f'{k}="{v}"' for k, v in a.items()) + ">",
        f"Tranh: {c['hinh_anh']}",
        f"Từ khóa: {', '.join(c['tu_khoa'][o])}",
        f"Nghĩa: {c['y_nghia'][o]}",
        *[f"Nghĩa về {TOPICS[t].lower()}: {c['chu_de'][t][o]}" for t in TOPICS],
        f"Lời khuyên (viết bằng hình ảnh trong tranh; đừng chép, hãy nói ra việc thật tương ứng): {c['loi_khuyen'][o]}",
        f"Ghi chú của Nguyệt về lá này: {c['nguyet']}",
        "</la>",
    ])


def y_rieng(draws: list[dict]) -> int:
    for i, d in enumerate(draws):
        if CARDS[d["cardId"]]["arcana"] == "major":
            return i
    return len(draws) - 1


def dau_vao(b: dict) -> str:
    name, pos = SPREADS[b["spread"]]
    draws = b["draws"]
    yi = y_rieng(draws)
    head = [f"<cau_hoi>{b['cau_hoi']}</cau_hoi>"]
    if b.get("boi_canh"):
        head.append(f"<boi_canh>{b['boi_canh']}</boi_canh>")
    head += [f"<cach_trai>{name}</cach_trai>", f"<tran_dung>{TRAN[b['spread']]}</tran_dung>"]
    if len(pos) >= 8:
        head.append(f"Bàn này có {len(pos)} lá: phần lớn là lá nhẹ, một hai câu; nhiều nhất ba lá nặng, mỗi lá nặng tối đa 70 chữ. Mỗi lá nói đúng vị trí của nó, đừng nói lại ý lá khác.")
    blocks = []
    for i, d in enumerate(draws):
        attrs = {"so": str(i + 1), "vi_tri": pos[i], "y_nghia_vi_tri": POSITION_MEANING[pos[i]], "y_rieng": "co" if i == yi else "khong"}
        if i > yi:
            attrs["luc_y_rieng"] = "chua_lat"
        if d["cardId"] in DANG_SO:
            attrs["dang_so"] = "co"
        attrs["duoc_dung"] = "chi_dang_so" if pos[i] in CAM_DUNG else "co"
        blocks.append(card_block(d, attrs))
    return "\n\n".join(head + blocks)


if __name__ == "__main__":
    viet_prompt()
    luu = DAY / "ban.json"
    cu = {b["so"]: b["draws"] for b in json.loads(luu.read_text(encoding="utf-8"))} if luu.exists() else {}
    (DAY / "dau-vao").mkdir(exist_ok=True)
    for b in BAN:
        b["draws"] = cu.get(b["so"]) or rut(len(SPREADS[b["spread"]][1]), b.get("ep_dang_so", False))
        b["y_rieng"] = y_rieng(b["draws"])
        (DAY / "dau-vao" / f"ban{b['so']}.txt").write_text(dau_vao(b), encoding="utf-8")
        ten = [f"{SPREADS[b['spread']][1][i]}: {CARDS[d['cardId']]['name_vi']}{' ngược' if d['reversed'] else ''}" for i, d in enumerate(b["draws"])]
        print(f"Bàn {b['so']} ({b['khach']}):", "; ".join(ten))
    luu.write_text(json.dumps(BAN, ensure_ascii=False, indent=1), encoding="utf-8")
    print("prompt-doc-bai:", len((DAY / "prompt-doc-bai.txt").read_text(encoding="utf-8").split()), "tiếng")
