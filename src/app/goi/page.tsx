import { PageShell } from "@/components/ui/PageShell";
import { BuyButton } from "./BuyButton";
import { WalletNow } from "./WalletNow";
import { TOPUPS, formatVnd, priceOf } from "@/lib/plans";
import type { SpreadId } from "@/lib/tarot/spreads";

export const metadata = { title: "Nạp tiền · Ngôi Nhà Bên Gốc Liễu" };

const TIERS = ["small", "mid", "big"] as const;
const PRICES: [string, SpreadId][] = [
  ["Một lá", "yes_no"],
  ["Ba lá", "past_present_path"],
  ["Năm lá", "love_five"],
  ["Thập tự Celtic, mười lá", "celtic_cross"],
];

export default function PricingPage() {
  return (
    <PageShell title="Nạp tiền" lead="Cậu nạp một khoản, xem tới đâu trừ tới đó. Không có gói tháng, không tự trừ thêm. Lần đầu xem thì có một lượt thử miễn phí.">
      <WalletNow />
      <div className="plan-grid">
        {TOPUPS.map((amount, i) => (
          <section key={amount} className={`pixel-frame plan-card is-${TIERS[i]}`}>
            <h2 className="plan-price">{formatVnd(amount)}</h2>
            <div className="plan-note">Đủ cho khoảng {Math.floor(amount / priceOf("past_present_path").from)} lần trải ba lá</div>
            <BuyButton amount={amount} />
          </section>
        ))}
      </div>
      <div className="prose-dark plan-faq">
        <h2>Mỗi lần xem hết bao nhiêu?</h2>
        <table className="price-table">
          <thead>
            <tr>
              <th scope="col">Cách trải</th>
              <th scope="col">Thường hết</th>
              <th scope="col">Hỏi thêm nhiều</th>
            </tr>
          </thead>
          <tbody>
            {PRICES.map(([name, id]) => (
              <tr key={id}>
                <th scope="row">{name}</th>
                <td>khoảng {formatVnd(priceOf(id).from)}</td>
                <td>tới {formatVnd(priceOf(id).to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>Đây là giá ước chừng. Nguyệt nói nhiều hay ít thì số tiền khác nhau một chút. Mỗi lần cậu hỏi thêm hay rút thêm một lá thì trừ thêm khoảng 4.000đ. Xem xong, web báo rõ buổi ấy trừ bao nhiêu và còn lại bao nhiêu.</p>
        <h2>Khi nào không bị trừ tiền?</h2>
        <p>Lá bài của ngày thì lúc nào cũng miễn phí. Nguyệt từ chối trải bài, buổi xem phải dừng vì cậu đang không ổn, hay web bị lỗi và Nguyệt chỉ nói được lời soạn sẵn, thì cũng không trừ.</p>
        <h2>Xem thử thế nào?</h2>
        <p>Mỗi người có một lượt trải một lá hoặc ba lá, chỉ cần ghi tên. Lượt thử có đủ lời luận và lời gom, nhưng chưa có phần hỏi thêm và rút thêm lá. Mỗi ngày web chỉ nhận một số lượt thử, hết thì hôm sau cậu quay lại.</p>
        <h2>Nạp tiền ra sao?</h2>
        <p>Quét mã VietQR bằng app ngân hàng bất kỳ. Tiền vào số dư ngay khi ngân hàng báo về. Web không lưu thẻ hay tài khoản ngân hàng. Tiền đã nạp không hoàn lại, nhưng số dư không hết hạn, khi nào muốn xem thì cậu dùng. Số dư chỉ để xem bài ở đây và không chuyển cho người khác được.</p>
      </div>
    </PageShell>
  );
}
