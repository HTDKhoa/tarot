import { PageShell } from "@/components/ui/PageShell";
import { AnyAmount } from "./AnyAmount";
import { BuyButton } from "./BuyButton";
import { WalletNow } from "./WalletNow";
import { TOPUPS, formatVnd } from "@/lib/plans";

const LEAD = "Cậu gửi trước một ít tiền trà, rồi lúc nào có chuyện muốn hỏi thì tới ngồi với ta. Lần đầu thì cứ vào, ta mời.";

// không lên Google: người tìm tarot phải gặp trang chủ hay trang lá bài trước, không phải trang gửi tiền (chủ dự án góp ý 2027-01-01)
export const metadata = { title: "Tiền trà · Ngôi Nhà Bên Gốc Liễu", description: LEAD, robots: { index: false } };

const TIERS = ["small", "mid", "big"] as const;

export default function PricingPage() {
  return (
    <PageShell title="Gửi Nguyệt tiền trà" lead={LEAD}>
      <WalletNow />
      <div className="plan-grid">
        {TOPUPS.map(({ name, amount }, i) => (
          <section key={amount} className={`pixel-frame plan-card is-${TIERS[i]}`}>
            <h2 className="plan-name">{name}</h2>
            <div className="plan-price">{formatVnd(amount)}</div>
            <BuyButton amount={amount} />
          </section>
        ))}
        <AnyAmount />
      </div>
      {/* lời Nguyệt: không bảng giá, không nhắc AI hay cách tính ở đây (chủ dự án quyết 2026-12-30); phần ấy nằm ở Điều khoản */}
      <div className="prose-dark plan-faq">
        <h2>Gửi rồi thì sao?</h2>
        <p>Cậu quét mã bằng app ngân hàng, tiền trà về tới là hỏi được ngay. Mỗi lần xem, ta trừ dần vào đó: chuyện ngắn thì ít, ngồi lâu hỏi nhiều thì nhiều hơn một chút. Trước khi rút bài, cậu biết trước khoảng bao nhiêu, xem xong thì thấy còn lại bao nhiêu.</p>
        <h2>Lần đầu tới đây</h2>
        <p>Lần đầu là ta mời. Cậu ghi tên rồi hỏi một chuyện, ta trải một lá hoặc ba lá và đọc trọn cho cậu nghe. Nghe xong còn thắc mắc thì cậu hỏi thêm được một câu. Mỗi tháng ta chỉ mời được một số người, tháng nào hết thì đầu tháng sau cậu quay lại. Muốn có thêm lượt thì cậu mời bạn bè, link nằm ở nút &quot;Mời bạn&quot; trên trang chủ.</p>
        <h2>Những lúc ta không lấy tiền</h2>
        <p>Lá bài của ngày thì cậu cứ vào rút, ngày nào cũng được. Chuyện nào ta không nhận xem, buổi nào phải dừng vì cậu đang không ổn, hay lúc web trục trặc, ta cũng không lấy đồng nào.</p>
        <h2>Tiền trà để được bao lâu?</h2>
        <p>Bao lâu cũng được. Tiền trà đã gửi thì ta không hoàn lại, nhưng vẫn để đó cho cậu, bao giờ có chuyện muốn hỏi thì dùng. Tiền này chỉ dùng để trải bài ở đây, không chuyển sang cho người khác được.</p>
      </div>
    </PageShell>
  );
}
