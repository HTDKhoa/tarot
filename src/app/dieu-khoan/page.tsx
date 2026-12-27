import { PageShell } from "@/components/ui/PageShell";

export const metadata = { title: "Điều khoản · Ngôi Nhà Bên Gốc Liễu" };

export default function Terms() {
  return (
    <PageShell title="Điều khoản sử dụng" lead="Bản nháp, cần rà soát pháp lý trước khi ra mắt.">
      <div className="prose-dark">
        <h2>Mục đích</h2>
        <p>Ngôi Nhà Bên Gốc Liễu là sản phẩm giải trí và tự chiêm nghiệm. Các lời giải bài không phải lời tiên tri, không phải lời khuyên y tế, pháp lý, tài chính hay tâm lý chuyên môn.</p>
        <h2>Nhân vật và lá bài</h2>
        <p>Nguyệt là một nhân vật hư cấu. Lá bài được rút ngẫu nhiên bằng bộ sinh số ngẫu nhiên mật mã trên máy chủ.</p>
        <h2>Độ tuổi</h2>
        <p>Dịch vụ dành cho người từ 18 tuổi trở lên.</p>
        <h2>Nạp tiền và trừ tiền</h2>
        <ul>
          <li>Cậu nạp tiền qua VietQR theo các mức ghi ở trang Nạp tiền. Mỗi mức nạp thanh toán một lần, không tự nạp lại.</li>
          <li>Mỗi lần xem bài trừ vào số dư theo lượng chữ AI đã đọc và viết trong buổi ấy. Giá ước chừng ghi ở trang Nạp tiền; số trừ thật được báo khi buổi xem kết thúc và nằm trong lịch sử.</li>
          <li>Không trừ tiền khi buổi xem bị từ chối, phải dừng vì lý do an toàn, hoặc khi AI bị lỗi.</li>
          <li>Tiền đã nạp không hoàn lại. Số dư không hết hạn, cậu dùng lúc nào cũng được, nhưng chỉ để xem bài trong web và không chuyển cho người khác.</li>
          <li>Mỗi người có một lượt xem thử miễn phí. Số lượt thử mỗi ngày của cả web có hạn.</li>
          <li>Gói tháng và gói năm đã mua trước đây vẫn dùng được tới ngày hết hạn, với 30 lần trải bài mỗi tháng.</li>
        </ul>
        <h2>Khi cậu cần giúp đỡ</h2>
        <p>Nếu cậu đang gặp nguy hiểm hoặc có ý định tự làm hại bản thân, hãy gọi 115 hoặc tới cơ sở y tế gần nhất, và liên hệ một người cậu tin tưởng.</p>
      </div>
    </PageShell>
  );
}
