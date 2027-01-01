"use client";
import { PageLink } from "@/components/ui/PageLink";
import { useEffect, useRef, useState } from "react";
import { toggleSound } from "@/lib/sound";
import { assetUrl } from "@/lib/assets";
import { storageSet } from "@/lib/storage";
import { sceneStore, useScene } from "@/lib/store";
import { BrandMark } from "./BrandMark";
import { NavLinks } from "./NavLinks";
import type { ReaderLine } from "@/lib/tarot/types";
import type { PlanStatus } from "@/lib/plans";

export interface Me {
  configured: boolean;
  user: { id: string; email?: string } | null;
  /** tên Nguyệt gọi khách; askName: chưa hỏi lần nào (name khi ấy là tên trong tài khoản Google) */
  name: string | null;
  askName: boolean;
  status: PlanStatus | null;
  greeting: ReaderLine[];
}

/**
 * Thanh trên cùng. Màn rộng: các liên kết nằm một hàng. Điện thoại: gộp vào nút "Menu" mở một khung pixel,
 * vì khi đã đăng nhập (Nạp tiền, Nhật ký, Đồ họa, Tên · Thoát) một hàng không còn vừa.
 * Cả hai dạng cùng có trong HTML và CSS chọn dạng nào hiện (điểm ngắt 640 px), để máy chủ dựng đúng ngay từ đầu:
 * trước đây JS mới quyết định sau khi tải, nên trên điện thoại thanh dựng dạng rộng (2 hàng) rồi co lại.
 */
export function TopBar({ me, onInvite }: { me: Me | null; onInvite: () => void }) {
  const quality = useScene((s) => s.quality);
  const sound = useScene((s) => s.sound);
  // đang ở bàn trải bài thì không mời sang trang tra cứu: khách cần tập trung vào buổi đọc
  const reading = useScene((s) => s.stage === "table");
  // đã bước qua cửa thì biển tên là căn phòng, không còn là ngôi nhà nhìn từ ngoài
  const indoors = useScene((s) => s.stage === "inside" || s.stage === "table");
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggleQuality = () => {
    const q = quality === "high" ? "low" : "high";
    storageSet("nguyet_quality", q);
    sceneStore.set({ quality: q });
  };

  // menu mở: chạm ra ngoài hoặc Esc để đóng, focus trả về nút Menu
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !buttonRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = (compact: boolean) => (
    <>
      {/* ở bàn trải bài không mời sang Bộ bài hay Tiền trà: khách đang tập trung, và Nguyệt không nhắc chuyện tiền giữa lúc giải bài */}
      <NavLinks show={[...(reading ? [] : (["deck", "plans"] as const)), ...(me?.user ? (["journal"] as const) : [])]} />
      {me?.user && me.status && !reading && (
        <button
          type="button"
          className="nav-sign"
          onClick={() => {
            setOpen(false);
            onInvite();
          }}
        >
          <img src={assetUrl("/assets/cards/suit_cups.png")} alt="" className="nav-icon is-plans" />
          Mời bạn
        </button>
      )}
      {/* tên đọc theo đúng chữ hiển thị (gồm trạng thái); title nói rõ việc nút làm */}
      {/* cài đặt, không phải lối đi: chữ nhỏ, mờ, đứng sau các biển */}
      {/* tắt tiếng thì lúc nào cũng phải với tới được, kể cả ở bàn */}
      <button type="button" className="nav-setting" data-sound-toggle onClick={toggleSound} title="Bật hay tắt tiếng">
        {sound ? "Tiếng: bật" : "Tiếng: tắt"}
      </button>
      {/* thanh ngang ở bàn bỏ mức đồ họa cho gọn; trong Menu điện thoại vẫn giữ, phòng khi máy chậm giữa buổi đọc */}
      {!(reading && !compact) && (
        <button type="button" className="nav-setting" onClick={toggleQuality} title="Đổi mức đồ họa">
          {quality === "high" ? "Đồ họa: cao" : "Đồ họa: nhẹ"}
        </button>
      )}
      {/* ghi tên diễn ra trước cửa nhà (khi đi theo lối mòn), không phải một nút trên thanh; ở đây chỉ còn lối thoát */}
      {me?.user && (
        <form action="/auth/signout" method="post">
          <button type="submit" title={me.user.email}>
            {me.name ?? "Tài khoản"} · Thoát
          </button>
        </form>
      )}
    </>
  );
  return (
    <header className="topbar">
      <PageLink href="/" className="brand">
        <BrandMark /> {indoors ? "Phòng Của Nguyệt" : "Ngôi Nhà Bên Gốc Liễu"}
      </PageLink>
      <nav className="topnav topnav-wide">
        {items(false)}
      </nav>
      <div className="topnav topnav-compact">
        <button ref={buttonRef} type="button" className="menu-button" aria-expanded={open} aria-controls="menu-chinh" onClick={() => setOpen((o) => !o)}>
          Menu
        </button>
        {open && (
          <div id="menu-chinh" ref={menuRef} className="topmenu pixel-frame" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
            {items(true)}
          </div>
        )}
      </div>
    </header>
  );
}
