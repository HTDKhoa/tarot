"use client";
import { useState } from "react";
import { TOPUP_MIN, formatVnd } from "@/lib/plans";
import { BuyButton } from "./BuyButton";

/**
 * Ô gửi số tiền tùy ý. Đang gõ thì để nguyên chữ khách gõ, rời ô mới chấm hàng nghìn: bộ gõ tiếng Việt (Telex) còn giữ
 * cả từ trong lúc gõ, sửa chữ ngay lúc ấy thì số bị chép chồng, gõ 15000 thành 15.001.500.
 */
export function AnyAmount() {
  const [text, setText] = useState("");
  const amount = Number(text.replace(/\D/g, ""));
  return (
    <section className="pixel-frame plan-card plan-any">
      <div>
        <h2 className="plan-name">
          <label htmlFor="so-tien">Tùy Tâm</label>
        </h2>
        <p className="plan-note" id="so-tien-tu">
          Cậu gửi bao nhiêu cũng quý, từ {formatVnd(TOPUP_MIN)} trở lên.
        </p>
      </div>
      <div className="plan-any-box">
        <input
          id="so-tien"
          aria-describedby="so-tien-tu"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          maxLength={12}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => setText(amount ? amount.toLocaleString("vi-VN") : "")}
        />
        <span aria-hidden>đ</span>
      </div>
      <BuyButton amount={amount} />
    </section>
  );
}
