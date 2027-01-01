import { PageShell } from "@/components/ui/PageShell";

export const metadata = {
  title: "Quyền riêng tư · Ngôi Nhà Bên Gốc Liễu",
  description: "Web lưu những gì khi cậu xem tarot, dùng để làm gì, và cách xóa toàn bộ dữ liệu của cậu.",
};

export default function Privacy() {
  return (
    <PageShell title="Quyền riêng tư">
      <div className="prose-dark">
        <h2>Chúng tôi lưu gì</h2>
        <ul>
          <li>Tên và email từ tài khoản Google của cậu.</li>
          <li>Tên cậu muốn Nguyệt gọi. Cậu đổi lại được bằng nút &quot;Đổi tên gọi&quot;.</li>
          <li>Câu hỏi, các lá đã rút, lời giải và ghi chú trong nhật ký.</li>
          <li>Những câu cậu gõ cho Nguyệt giữa buổi đọc, khi cậu đã ghi tên (đăng nhập). Xóa lần xem nào thì các câu ấy bị xóa theo.</li>
          <li>Lịch sử thanh toán (mã đơn, số tiền, trạng thái). Không lưu thông tin thẻ hay tài khoản ngân hàng.</li>
          <li>Số tiền trà còn lại, mỗi lần trừ tiền (thời điểm, số tiền, lượng chữ AI đã dùng, không kèm câu hỏi hay lá bài) và việc cậu đã dùng lượt xem thử hay chưa. Trình duyệt cũng giữ một cookie ghi lại việc máy này đã xem thử.</li>
          <li>Nếu cậu tới từ link mời: tài khoản nào đã mời cậu và cậu đã trải bài đầu hay chưa. Người mời chỉ thấy số lượt mình được tặng, không thấy cậu là ai hay cậu hỏi gì.</li>
        </ul>
        <h2>Dùng để làm gì</h2>
        <p>Để hiện lại nhật ký cho cậu, để Nguyệt nhớ chuyện cũ khi cậu quay lại, và để tính tiền trà còn lại. Không bán dữ liệu, không dùng để quảng cáo.</p>
        <h2>Bên thứ ba</h2>
        <p>Dữ liệu được lưu trên Supabase. Câu hỏi, tên gọi và những câu cậu gõ trong buổi xem được gửi tới dịch vụ AI của Anthropic để viết lời đọc bài. Cậu đăng nhập qua Google, và gửi tiền trà qua payOS.</p>
        <h2>Quyền của cậu</h2>
        <p>Cậu xem và sửa ghi chú trong Nhật ký. Mỗi lần xem có nút &quot;Xóa lần xem này&quot;; cuối trang Nhật ký có nút &quot;Xóa toàn bộ dữ liệu của tôi&quot;, xóa hẳn mọi câu hỏi, lá bài, lời giải, ghi chú, tên gọi và hồ sơ.</p>
        <p>Sau khi xóa, chúng tôi chỉ giữ: lịch sử thanh toán (theo yêu cầu kế toán), số tiền trà còn lại cùng lịch sử trừ tiền (không kèm câu hỏi hay lá bài), gói đã mua trước đây và số lượt đã dùng của gói ấy, việc đã dùng lượt xem thử, việc mời bạn cùng số lượt được tặng, và tài khoản đăng nhập Google.</p>
      </div>
    </PageShell>
  );
}
