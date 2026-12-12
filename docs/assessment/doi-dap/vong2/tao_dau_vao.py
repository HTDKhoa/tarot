"""Vòng thử đối đáp thứ hai: không còn nút trả lời viết sẵn, khách gõ chữ ở điểm dừng.

Prompt lấy nguyên văn từ src/lib/tarot/readAI.ts (VOICE, READING_TASK, TURN_TASK và hai đoạn của CARD_CRAFT),
nên bộ thử chạy đúng bản sẽ lên trang thật. Đầu vào dựng theo header() và cardBlock() của readAI.ts.
Dùng lại lá đã rút ở vòng một (../ban.json).
"""
import json
import re
from pathlib import Path

GOC = Path(__file__).resolve().parents[4]
DAY = Path(__file__).resolve().parent
READ_AI = (GOC / "src/lib/tarot/readAI.ts").read_text(encoding="utf-8")
CARDS = json.loads((GOC / "src/data/tarot_vi.json").read_text(encoding="utf-8"))["cards"]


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
    doc = literal("READING_TASK").replace("{{NOI_CHO_RO}}", noi_cho_ro, 1).replace("{{CAU_CHU_NHA}}", cau_chu_nha, 1)
    (DAY / "prompt-doc-bai.txt").write_text(VOICE + "\n\n" + doc, encoding="utf-8")
    (DAY / "prompt-luot-go.txt").write_text(VOICE + "\n\n" + literal("TURN_TASK"), encoding="utf-8")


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
# đúng như STOP_CAP, NO_STOP, SCARY trong readAI.ts
TRAN = {"past_present_path": 1, "situation_obstacle_advice": 1, "love_three": 2, "love_five": 2, "celtic_cross": 3}
CAM_DUNG = {"Hướng đi", "Lời khuyên", "Kết cục"}
DANG_SO = {"death", "the-tower", "the-devil", "three-of-swords", "nine-of-swords", "ten-of-swords"}

# vòng hai không có bối cảnh hỏi thêm (app không có bước ấy); khách mỗi bàn đóng vai khác
BAN = json.loads((DAY.parent / "ban.json").read_text(encoding="utf-8"))
for b in BAN:
    b.pop("boi_canh", None)
    b.pop("y_rieng", None)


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


def head(b: dict, doc_bai: bool) -> list[str]:
    name, pos = SPREADS[b["spread"]]
    h = [f"<cau_hoi>{b['cau_hoi']}</cau_hoi>", f"<cach_trai>{name}</cach_trai>"]
    if doc_bai:
        h.append(f"<tran_dung>{TRAN[b['spread']]}</tran_dung>")
        if len(pos) >= 8:
            h.append(f"Bàn này có {len(pos)} lá: phần lớn là lá nhẹ, một hai câu; nhiều nhất ba lá nặng, mỗi lá nặng tối đa 70 chữ. Mỗi lá nói đúng vị trí của nó, đừng nói lại ý lá khác.")
    return h


def dau_vao(b: dict) -> str:
    _, pos = SPREADS[b["spread"]]
    blocks = []
    for i, d in enumerate(b["draws"]):
        attrs = {"so": str(i + 1), "vi_tri": pos[i], "y_nghia_vi_tri": POSITION_MEANING[pos[i]]}
        if CARDS[d["cardId"]]["slug"] in DANG_SO:
            attrs["dang_so"] = "co"
        attrs["duoc_dung"] = "khong" if pos[i] in CAM_DUNG else "co"
        blocks.append(card_block(d, attrs))
    return "\n\n".join(head(b, True) + blocks)


if __name__ == "__main__":
    viet_prompt()
    for b in BAN:
        (DAY / "dau-vao" / f"ban{b['so']}.txt").write_text(dau_vao(b), encoding="utf-8")
        ten = [f"{SPREADS[b['spread']][1][i]}: {CARDS[d['cardId']]['name_vi']}{' ngược' if d['reversed'] else ''}" for i, d in enumerate(b["draws"])]
        print(f"Bàn {b['so']} ({b['khach']}):", "; ".join(ten))
    print("prompt-doc-bai:", len((DAY / "prompt-doc-bai.txt").read_text(encoding="utf-8").split()), "tiếng")
