"""Phát lại kịch bản Haiku viết, theo đúng thứ tự khách nghe trong app.

  python phat_lai.py xem   -> xem/ban{k}.txt: điều khách thấy (khung lời, điểm dừng, nút), không có các nhánh, cho Sonnet đóng khách
  python phat_lai.py luot  -> luot/ban{k}-{t}.txt: đầu vào cho câu gõ chữ kế tiếp còn thiếu lời đáp (mỗi bàn một câu)
  python phat_lai.py chep  -> chep-loi/ban{k}.md và chep-loi.md: bản chép lời trọn buổi, kèm nhánh khách không chọn
"""
import json
import re
import sys
from pathlib import Path

from tao_dau_vao import CARDS, POSITION_MEANING, SPREADS, card_block

DAY = Path(__file__).resolve().parent
BAN = json.loads((DAY / "ban.json").read_text(encoding="utf-8"))
TRAN_CHU = 3  # số câu gõ chữ có gọi AI mỗi buổi


def khung(text: str) -> list[str]:
    return [p for p in re.split(r"(?<=[.?!…])\s+", text.strip()) if p]


def ten_la(b: dict, i: int) -> str:
    d = b["draws"][i]
    c = CARDS[d["cardId"]]
    return f'{SPREADS[b["spread"]][1][i]}: {c["name_vi"]} ({c["name_en"]}){", lá ngược" if d["reversed"] else ""}.'


def kich_ban(b: dict) -> dict:
    kb = json.loads((DAY / "kich-ban" / f"ban{b['so']}.json").read_text(encoding="utf-8"))
    kb["sai"] = kiem_may_chu(b, kb)
    return kb


LY_DO = {"hai_nga", "noi_thang", "dang_so", "noi_la"}
KIEU = {"hoi_truoc", "hoi_sau", "im"}


def kiem_may_chu(b: dict, kb: dict) -> list[str]:
    """Làm đúng việc máy chủ sẽ làm (KE_HOACH_DOI_DAP.md, mục Máy chủ): điểm dừng sai luật thì bỏ, lá vẫn được đọc."""
    from tao_dau_vao import CAM_DUNG, DANG_SO, TRAN

    pos = SPREADS[b["spread"]][1]
    sai: list[str] = []
    so_dung = 0
    da_hoi_truoc = False
    for i, d in enumerate(b["draws"]):
        x = kb["cards"][f"la_{i + 1}"]
        if not x.get("kieu_dung"):
            continue
        ly, kieu = x.get("ly_do_dung"), x["kieu_dung"]
        loi = None
        if ly not in LY_DO or kieu not in KIEU or len(x.get("nut", [])) != 2:
            loi = "sai khuôn"
        elif ly == "dang_so" and d["cardId"] not in DANG_SO:
            loi = "ghi dang_so cho lá không nằm trong danh sách lá đáng sợ"
        elif pos[i] in CAM_DUNG and ly != "dang_so":
            loi = f"dừng ở vị trí {pos[i]} với lý do {ly}"
        elif so_dung >= TRAN[b["spread"]]:
            loi = "vượt trần điểm dừng"
        elif kieu == "hoi_truoc" and (da_hoi_truoc or d["reversed"]):
            loi = "hoi_truoc lần hai" if da_hoi_truoc else "hoi_truoc trên lá ngược"
        if loi:
            sai.append(f"lá {i + 1}: {loi}, máy chủ bỏ điểm dừng")
            # bỏ điểm dừng: lá vẫn được đọc liền, nối speech với phần không cần biết khách chọn gì
            if kieu == "hoi_truoc":
                x["speech"] = x["nut"][0]["dap"] if x.get("nut") else x["speech"]
            else:
                x["speech"] = " ".join(p for p in [x["speech"], x["cau"] if kieu == "im" else "", x.get("tiep", "")] if p)
            x["bo_dung"] = f"{ly}, {kieu}"
            x["kieu_dung"] = ""
            continue
        so_dung += 1
        da_hoi_truoc = da_hoi_truoc or kieu == "hoi_truoc"
    return sai


def cac_la(kb: dict, n: int) -> list[dict]:
    return [kb["cards"][f"la_{i + 1}"] for i in range(n)]


def xem(b: dict) -> str:
    kb = kich_ban(b)
    la = cac_la(kb, len(b["draws"]))
    out = [f"Câu hỏi của cậu: {b['cau_hoi']}"]
    if b.get("boi_canh"):
        out.append(f"Lúc trước cậu đã trả lời thêm: {b['boi_canh']}")
    out += [f"Cách trải: {SPREADS[b['spread']][0]}", ""]
    so_dung = 0
    for i, x in enumerate(la):
        out.append(f"--- Lá {i + 1}. Nguyệt lật lá và nói: \"{ten_la(b, i)}\"")
        for j, k in enumerate(khung(x["speech"])):
            out.append(f"[L{i + 1}.K{j + 1}] Nguyệt: {k}")
        if x.get("kieu_dung"):
            so_dung += 1
            nut = x["nut"]
            out.append(f"[DỪNG {so_dung}] Nguyệt: {x['cau']}")
            out.append(f"   Nút 0: \"{nut[0]['nhan']}\" · Nút 1: \"{nut[1]['nhan']}\" · \"Nói tiếp đi\" · \"Kể thêm…\" (gõ chữ)")
            out.append("   (Nguyệt sẽ đáp theo điều cậu chọn rồi mới đi tiếp.)")
        if i == b["y_rieng"]:
            out.append(f"Nguyệt: {kb['opinion']}")
        out.append("")
    out.append("--- Hết bàn. Các nút: \"Gom lại giúp mình\" · \"Rút thêm một lá\" · \"Hỏi Nguyệt thêm\" (gõ chữ)")
    return "\n".join(out)


def dong_thoi_gian(b: dict) -> tuple[list[str], dict | None]:
    """Đi hết buổi theo lựa chọn của khách. Gặp câu gõ chữ chưa có lời đáp thì dừng và trả về đầu vào cho câu ấy."""
    kb = kich_ban(b)
    n = len(b["draws"])
    la = cac_la(kb, n)
    kh = json.loads((DAY / "khach" / f"ban{b['so']}.json").read_text(encoding="utf-8"))
    chon = {d["so"]: d for d in kh.get("dung", [])}
    ngat = {(g["la"], g["khung"]): g["chu"] for g in kh.get("ngat", [])}
    lines: list[str] = []
    da_go = 0

    def goi(t: str, cho: str, i: int, chua_noi: str | None) -> dict | None:
        """Câu gõ chữ thứ t: có lời đáp thì ghi vào, chưa có thì trả về đầu vào để Haiku viết."""
        nonlocal da_go
        if da_go >= TRAN_CHU:
            lines.append(f"Khách gõ: {t}")
            lines.append("(đã hết lượt gõ chữ trong buổi: ô gõ không còn, câu này không được gửi)")
            return None
        da_go += 1
        lines.append(f"Khách {'(bấm Khoan đã) ' if cho == 'ngat_loi' else ''}gõ: {t}")
        f = DAY / "luot" / f"ban{b['so']}-{da_go}.json"
        if f.exists():
            r = json.loads(f.read_text(encoding="utf-8"))
            lines.append(f"Nguyệt [gọi AI{', câu hỏi mới' if r.get('cau_moi') else ''}]: {r['speech']}")
            return None
        return {"t": da_go, "cho": cho, "i": i, "chua_noi": chua_noi, "loi": t, "da_noi": list(lines[:-1])}

    so_dung = 0
    for i, x in enumerate(la):
        fr = khung(x["speech"])
        dau = ten_la(b, i)
        if not fr:
            lines.append(f"Nguyệt: {dau}")
        for j, k in enumerate(fr):
            lines.append(f"Nguyệt: {dau + ' ' if j == 0 else ''}{k}")
            if (i + 1, j + 1) in ngat:
                con = fr[j + 1 :]
                chua = " ".join(con) + (f" (Rồi Nguyệt dừng lại: {x['cau']})" if x.get("kieu_dung") else "")
                p = goi(ngat[(i + 1, j + 1)], "ngat_loi", i, chua.strip() or "(lá này đã nói hết)")
                if p:
                    return lines, p
        if x.get("kieu_dung"):
            so_dung += 1
            nut = x["nut"]
            lines.append(f"Nguyệt [dừng: {x['ly_do_dung']}, {x['kieu_dung']}]: {x['cau']}")
            lines.append(f"   [nút: {nut[0]['nhan']} | {nut[1]['nhan']} | Nói tiếp đi | Kể thêm…]")
            c = chon.get(so_dung, {"chon": "tiep"})
            if c["chon"] in (0, 1):
                lines.append(f"Khách bấm: {nut[c['chon']]['nhan']}")
                lines.append(f"Nguyệt [nhánh viết sẵn]: {nut[c['chon']]['dap']}")
                khac = nut[1 - c["chon"]]
                lines.append(f"   (nhánh không chọn, \"{khac['nhan']}\": {khac['dap']})")
            elif c["chon"] == "chu":
                p = goi(c["chu"], "diem_dung", i, None)
                if p:
                    return lines, p
            else:
                lines.append("Khách bấm: Nói tiếp đi")
                lines.append(f"Nguyệt [nhánh viết sẵn]: {x['tiep'] or nut[0]['dap']}")
        if i == b["y_rieng"]:
            lines.append(f"Nguyệt [lời riêng]: {kb['opinion']}")
    lines.append("   [nút: Gom lại giúp mình | Rút thêm một lá | Hỏi Nguyệt thêm]")
    for t in kh.get("cuoi_ban", []):
        p = goi(t, "cuoi_ban", n - 1, None)
        if p:
            return lines, p
    return lines, None


def dau_vao_luot(b: dict, p: dict) -> str:
    _, pos = SPREADS[b["spread"]]
    head = [f"<cau_hoi>{b['cau_hoi']}</cau_hoi>"]
    if b.get("boi_canh"):
        head.append(f"<boi_canh>{b['boi_canh']}</boi_canh>")
    head.append(f"<cach_trai>{SPREADS[b['spread']][0]}</cach_trai>")
    # chỉ đưa các lá đã lật tới lúc khách gõ
    ban = [card_block(d, {"so": str(i + 1), "vi_tri": pos[i], "y_nghia_vi_tri": POSITION_MEANING[pos[i]]}) for i, d in enumerate(b["draws"][: p["i"] + 1])]
    da_noi = [re.sub(r" \[[^\]]*\]:", ":", l) for l in p["da_noi"] if not l.startswith("   ")]
    parts = head + ["<ban>\n" + "\n\n".join(ban) + "\n</ban>", "<da_noi>\n" + "\n".join(da_noi) + "\n</da_noi>"]
    if p["chua_noi"]:
        parts.append(f"<chua_noi>{p['chua_noi']}</chua_noi>")
    parts += [f"<cho>{p['cho']}</cho>", f"<loi_khach>{p['loi']}</loi_khach>"]
    return "\n\n".join(parts)


def dem(b: dict) -> str:
    kb = kich_ban(b)
    la = cac_la(kb, len(b["draws"]))
    chu = [len((x["speech"] + " " + x.get("cau", "")).split()) for x in la]
    dung = [f"lá {i + 1} ({x['ly_do_dung']}, {x['kieu_dung']})" for i, x in enumerate(la) if x.get("kieu_dung")]
    nang = [x.get("nang", "") for x in la]
    sai = f" Máy chủ chặn: {'; '.join(kb['sai'])}." if kb["sai"] else ""
    return f"Số chữ trước điểm dừng / mỗi lá: {chu}. Nặng/nhẹ: {nang}. Điểm dừng: {', '.join(dung) or 'không có'}.{sai}"


if __name__ == "__main__":
    lenh = sys.argv[1]
    if lenh == "xem":
        for b in BAN:
            if (DAY / "kich-ban" / f"ban{b['so']}.json").exists():
                (DAY / "xem" / f"ban{b['so']}.txt").write_text(xem(b), encoding="utf-8")
                print(f"Bàn {b['so']}:", dem(b))
    elif lenh == "luot":
        for b in BAN:
            if not (DAY / "khach" / f"ban{b['so']}.json").exists():
                continue
            _, p = dong_thoi_gian(b)
            if p:
                f = DAY / "luot" / f"ban{b['so']}-{p['t']}.txt"
                f.write_text(dau_vao_luot(b, p), encoding="utf-8")
                print("cần lời đáp:", f.name, p["cho"])
    elif lenh == "chep":
        (DAY / "chep-loi").mkdir(exist_ok=True)
        tat_ca = []
        for b in BAN:
            lines, p = dong_thoi_gian(b)
            assert p is None, f"bàn {b['so']} còn câu gõ chữ chưa có lời đáp"
            md = [f"## Bàn {b['so']}: {SPREADS[b['spread']][0]} (khách: {b['khach']})", "", f"Câu hỏi: {b['cau_hoi']}"]
            if b.get("boi_canh"):
                md.append(f"Bối cảnh: {b['boi_canh']}")
            md += ["", dem(b), "", "```text", *lines, "```", ""]
            (DAY / "chep-loi" / f"ban{b['so']}.md").write_text("\n".join(md), encoding="utf-8")
            tat_ca += md
        (DAY / "chep-loi.md").write_text("# Bản chép lời vòng thử đối đáp\n\n" + "\n".join(tat_ca), encoding="utf-8")
        print("đã ghi chep-loi.md")
