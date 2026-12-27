"use client";
import type { ComponentProps, MouseEvent } from "react";

/** Xóa trạng thái đang chuyển trang khi khách bấm Back từ bộ nhớ đệm (BFCache). */
if (typeof window !== "undefined") {
  window.addEventListener("pageshow", () => {
    delete document.documentElement.dataset.navigating;
    for (const el of document.querySelectorAll<HTMLElement>("a[data-navigating]")) {
      delete el.dataset.navigating;
    }
  });
}

/**
 * Lối sang trang khác trong web: thẻ <a> thường, không dùng next/link. next/link tải trước từng trang bằng yêu cầu riêng
 * (RSC) mà tệp tĩnh không trả lời được, nên cái nào cũng phải chạy máy chủ: mỗi lần mở trang chủ tốn 11 lượt trong
 * 100.000 lượt miễn phí một ngày. Thẻ <a> mở thẳng tệp HTML dựng sẵn (tools/static-pages.mjs), không chạy máy chủ;
 * trình duyệt tải trước khi khách trỏ vào nhờ luật ở layout.tsx.
 * Bấm vào trang nội bộ thì bật ngay thanh vàng mảnh ở đỉnh màn và làm mờ nhẹ nút để khách thấy phản hồi ở khung đầu tiên.
 */
export function PageLink({ onClick, ...props }: ComponentProps<"a">) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      !e.defaultPrevented &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      !props.target &&
      !props.download &&
      typeof props.href === "string" &&
      props.href.startsWith("/")
    ) {
      e.currentTarget.dataset.navigating = "true";
      document.documentElement.dataset.navigating = "true";
    }
  };
  return <a {...props} onClick={handleClick} />;
}
