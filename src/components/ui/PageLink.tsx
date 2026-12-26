import type { ComponentProps } from "react";

/**
 * Lối sang trang khác trong web: thẻ <a> thường, không dùng next/link. next/link tải trước từng trang bằng yêu cầu riêng
 * (RSC) mà tệp tĩnh không trả lời được, nên cái nào cũng phải chạy máy chủ: mỗi lần mở trang chủ tốn 11 lượt trong
 * 100.000 lượt miễn phí một ngày. Thẻ <a> mở thẳng tệp HTML dựng sẵn (tools/static-pages.mjs), không chạy máy chủ;
 * trình duyệt tải trước khi khách trỏ vào nhờ luật ở layout.tsx.
 */
export const PageLink = (props: ComponentProps<"a">) => <a {...props} />;
