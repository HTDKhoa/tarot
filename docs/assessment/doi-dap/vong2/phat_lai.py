"""Phát lại kịch bản Haiku viết, theo đúng thứ tự khách nghe trong app (vòng hai: gõ chữ ở điểm dừng, không có nút trả lời).

  python phat_lai.py xem   -> xem/ban{k}.txt: điều khách thấy (khung lời, điểm dừng), cho Sonnet đóng khách
  python phat_lai.py luot  -> luot/ban{k}-{t}.txt: đầu vào cho câu gõ chữ kế tiếp còn thiếu lời đáp (mỗi bàn một câu)
  python phat_lai.py chep  -> chep-loi/ban{k}.md và chep-loi.md: bản chép lời trọn buổi

Khung lời, điểm dừng và đầu vào lượt gõ dựng giống reader.ts (composeReading) và api/reading/turn.
"""
import json
import re
import sys
from pathlib import Path

from tao_dau_vao import BAN, CAM_DUNG, CARDS, POSITION_MEANING, SPREADS, TRAN, card_block, head

DAY = Path(__file__).resolve().parent
TRAN_CHU = 3  # "Khoan đã" và "Hỏi Nguyệt thêm" mỗi buổi; câu đáp ở điểm dừng không tính
MAX_WORDS = 28


def khung(text: str) -> list[str]:
    """Như turns() trong reader.ts: gom câu thành khung tối đa 28 tiếng (một câu dài hơn vẫn đứng riêng)."""
    out, buf = [], ""
    for s in [p for p in re.split(r"(?<=[.!?…])\s+", text.strip()) if p]:
        nxt = f"{buf} {s}" if buf else s
        if buf and len(nxt.split()) > MAX_WORDS:
            out.append(buf)
            buf = s
        else:
            buf = nxt
    if buf:
        out.append(buf)
    return out


def ten_la(b: dict, i: int) -> str:
    d = b["draws"][i]
    c = CARDS[d["cardId"]]
    return f'{SPREADS[b["spread"]][1][i]}: {c["name_vi"]} ({c["name_en"]}){", lá ngược" if d["reversed"] else ""}.'


def kiem_may_chu(b: dict, kb: dict) -> list[str]:
    """Như checkStops() trong readAI.ts: điểm dừng sai luật thì bỏ, lá vẫn được đọc liền."""
    pos = SPREADS[b["spread"]][1]
    sai: list[str] = []
    so_dung = 0
    da_hoi_truoc = False
    for i, d in enumerate(b["draws"]):
        x = kb["cards"][f"la_{i + 1}"]
        kieu = x.get("kieu_dung", "")
        if not kieu:
            continue
        cau, tiep, speech = x.get("cau", "").strip(), x.get("tiep", "").strip(), x.get("speech", "").strip()
        loi = None
        if not x.get("ly_do_dung") or not cau:
            loi = "thiếu lý do hay câu dừng"
        elif so_dung >= TRAN[b["spread"]]:
            loi = "vượt trần điểm dừng"
        elif pos[i] in CAM_DUNG:
            loi = f"dừng ở vị trí cấm {pos[i]}"
        elif kieu == "hoi_truoc" and (da_hoi_truoc or d["reversed"] or not tiep):
            loi = "hoi_truoc lần hai" if da_hoi_truoc else "hoi_truoc trên lá ngược" if d["reversed"] else "hoi_truoc thiếu tiep"
        elif kieu != "hoi_truoc" and not speech:
            loi = "thiếu speech"
        if loi:
            sai.append(f"lá {i + 1}: {loi}, máy chủ bỏ điểm dừng")
            x["speech"] = tiep if kieu == "hoi_truoc" else " ".join(p for p in [speech, cau if kieu == "im" else "", tiep] if p)
            x["bo_dung"] = f"{x.get('ly_do_dung')}, {kieu}"
            x["kieu_dung"] = ""
            continue
        so_dung += 1
        da_hoi_truoc = da_hoi_truoc or kieu == "hoi_truoc"
    return sai


def kich_ban(b: dict) -> dict:
    kb = json.loads((DAY / "kich-ban" / f"ban{b['so']}.json").read_text(encoding="utf-8"))
    kb["sai"] = kiem_may_chu(b, kb)
    return kb


def cac_la(kb: dict, n: int) -> list[dict]:
    return [kb["cards"][f"la_{i + 1}"] for i in range(n)]


def khung_la(b: dict, i: int, x: dict) -> list[str]:
    """Các khung lời của một lá trước khi dừng; khung cuối là câu dừng nếu lá có điểm dừng."""
    if x.get("kieu_dung") == "hoi_truoc":
        return khung(f"{ten_la(b, i)} {x['cau']}")
    fr = khung(f"{ten_la(b, i)} {x['speech']}")
    return fr + (khung(x["cau"]) if x.get("kieu_dung") else [])


def xem(b: dict) -> str:
    kb = kich_ban(b)
    out = [f"Câu hỏi của cậu: {b['cau_hoi']}", f"Cách trải: {SPREADS[b['spread']][0]}", ""]
    so_dung = 0
    for i, x in enumerate(cac_la(kb, len(b["draws"]))):
        out.append(f"--- Lá {i + 1}")
        fr = khung_la(b, i, x)
        dung = bool(x.get("kieu_dung"))
        for j, k in enumerate(fr):
            if dung and j == len(fr) - 1:
                so_dung += 1
                out.append(f"[DỪNG {so_dung}] Nguyệt: {k}")
                out.append("   (Nguyệt chờ. Cậu gõ vài chữ đáp lại, hoặc bấm \"Nói tiếp đi\".)")
            else:
                out.append(f"[L{i + 1}.K{j + 1}] Nguyệt: {k}   (nút \"Khoan đã\" để ngắt lời)")
        out.append("")
    out.append(f"Nguyệt: {kb['opinion']}")
    out.append("")
    out.append("--- Hết bàn. Các nút: \"Gom lại giúp mình\" · \"Rút thêm một lá\" · \"Hỏi Nguyệt thêm\" (gõ chữ)")
    return "\n".join(out)


def dong_thoi_gian(b: dict) -> tuple[list[str], dict | None]:
    """Đi hết buổi theo lựa chọn của khách. Gặp câu gõ chữ chưa có lời đáp thì dừng và trả về đầu vào cho câu ấy."""
    kb = kich_ban(b)
    n = len(b["draws"])
    kh = json.loads((DAY / "khach" / f"ban{b['so']}.json").read_text(encoding="utf-8"))
    chon = {d["so"]: d for d in kh.get("dung", [])}
    ngat = {(g["la"], g["khung"]): g["chu"] for g in kh.get("ngat", [])}
    lines: list[str] = []
    so_luot = 0
    da_go = 0

    def goi(t: str, cho: str, i: int, extra: dict) -> dict | None:
        nonlocal so_luot, da_go
        if cho != "diem_dung":
            if da_go >= TRAN_CHU:
                lines.append(f"Khách gõ: {t}")
                lines.append("   (đã hết lượt gõ chữ trong buổi: ô gõ không còn, câu này không được gửi)")
                return None
            da_go += 1
        so_luot += 1
        da_noi = list(lines)
        lines.append(f"Khách{' (bấm Khoan đã)' if cho == 'ngat_loi' else ''}: {t}")
        f = DAY / "luot" / f"ban{b['so']}-{so_luot}.json"
        if f.exists():
            r = json.loads(f.read_text(encoding="utf-8"))
            lines.extend(f"Nguyệt{' [câu hỏi mới]' if r.get('cau_moi') else ''}: {k}" for k in khung(r["speech"]))
            return None
        return {"t": so_luot, "cho": cho, "i": i, "loi": t, "da_noi": da_noi, **extra}

    so_dung = 0
    for i, x in enumerate(cac_la(kb, n)):
        fr = khung_la(b, i, x)
        dung = bool(x.get("kieu_dung"))
        for j, k in enumerate(fr):
            lines.append(f"Nguyệt: {k}")
            if dung and j == len(fr) - 1:
                break
            if (i + 1, j + 1) in ngat:
                p = goi(ngat[(i + 1, j + 1)], "ngat_loi", i, {"chua_noi": " ".join(fr[j + 1 :])})
                if p:
                    return lines, p
        if dung:
            so_dung += 1
            c = chon.get(so_dung, {"chon": "tiep"})
            if c["chon"] == "chu":
                p = goi(c["chu"], "diem_dung", i, {"y_dinh": x["tiep"]})
                if p:
                    return lines, p
            else:
                lines.append("Khách bấm: Nói tiếp đi")
                lines.extend(f"Nguyệt: {k}" for k in khung(x["tiep"]))
    lines.extend(f"Nguyệt: {k}" for k in khung(kb["opinion"]))
    for t in kh.get("cuoi_ban", []):
        p = goi(t, "cuoi_ban", n - 1, {})
        if p:
            return lines, p
    return lines, None


def dau_vao_luot(b: dict, p: dict) -> str:
    """Như writeTurnWithAI() trong readAI.ts: chỉ đưa các lá đã lật tới lúc khách gõ."""
    _, pos = SPREADS[b["spread"]]
    ban = [card_block(d, {"so": str(i + 1), "vi_tri": pos[i], "y_nghia_vi_tri": POSITION_MEANING[pos[i]]}) for i, d in enumerate(b["draws"][: p["i"] + 1])]
    da_noi = [re.sub(r" \[[^\]]*\]:", ":", l) for l in p["da_noi"] if not l.startswith("   ")]
    parts = head(b, False) + ["<ban>\n" + "\n\n".join(ban) + "\n</ban>", "<da_noi>\n" + "\n".join(da_noi) + "\n</da_noi>"]
    if p.get("y_dinh"):
        parts.append(f"<y_dinh>{p['y_dinh']}</y_dinh>")
    if p.get("chua_noi"):
        parts.append(f"<chua_noi>{p['chua_noi']}</chua_noi>")
    parts += [f"<cho>{p['cho']}</cho>", f"<loi_khach>{p['loi']}</loi_khach>"]
    return "\n\n".join(parts)


def dem(b: dict) -> str:
    kb = kich_ban(b)
    la = cac_la(kb, len(b["draws"]))
    chu = [len((x["speech"] + " " + (x.get("cau", "") if x.get("kieu_dung") else "")).split()) for x in la]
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
        tat_ca = []
        for b in BAN:
            lines, p = dong_thoi_gian(b)
            assert p is None, f"bàn {b['so']} còn câu gõ chữ chưa có lời đáp"
            kb = kich_ban(b)
            nhanh = [f"- lá {i + 1} ({x['ly_do_dung']}, {x['kieu_dung']}): hai_nhanh = {x.get('hai_nhanh', '')}" for i, x in enumerate(cac_la(kb, len(b["draws"]))) if x.get("kieu_dung")]
            md = [f"## Bàn {b['so']}: {SPREADS[b['spread']][0]} (khách: {b['khach']})", "", f"Câu hỏi: {b['cau_hoi']}", "", dem(b), "", *nhanh, "", "```text", *lines, "```", ""]
            (DAY / "chep-loi" / f"ban{b['so']}.md").write_text("\n".join(md), encoding="utf-8")
            tat_ca += md
        (DAY / "chep-loi.md").write_text("# Bản chép lời vòng thử đối đáp thứ hai\n\n" + "\n".join(tat_ca), encoding="utf-8")
        print("đã ghi chep-loi.md")
