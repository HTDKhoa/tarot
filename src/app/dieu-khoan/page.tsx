import { PageShell } from "@/components/ui/PageShell";

export const metadata = {
  title: "Điều khoản · Ngôi Nhà Bên Gốc Liễu",
  description: "Điều khoản sử dụng: xem tarot để giải trí và tự chiêm nghiệm, độ tuổi, tiền trà và những lúc không trừ tiền.",
};

export default function Terms() {
  return (
    <PageShell title="Điều khoản sử dụng">
      <div className="prose-dark">
        <h2>Mục đích</h2>
        <p>Ngôi Nhà Bên Gốc Liễu là sản phẩm giải trí và tự chiêm nghiệm. Các lời giải bài không phải lời tiên tri, không phải lời khuyên y tế, pháp lý, tài chính hay tâm lý chuyên môn.</p>
        <h2>Nhân vật và lá bài</h2>
        <p>Nguyệt là một nhân vật hư cấu. Lá bài được rút ngẫu nhiên bằng bộ sinh số ngẫu nhiên mật mã trên máy chủ.</p>
        <h2>Độ tuổi</h2>
        <p>Dịch vụ dành cho người từ 18 tuổi trở lên.</p>
        <h2>Tiền trà</h2>
        <ul>
          <li>Tiền trà là khoản tiền cậu trả trước để xem bài. Cậu gửi bằng cách quét mã qua app ngân hàng, chọn một mức có sẵn hay tự nhập số tiền ở trang Tiền trà. Mỗi lần gửi là một lần thanh toán, web không tự thu thêm.</li>
          <li>Mỗi lần xem bài trừ vào tiền trà theo lượng chữ AI đã đọc và viết trong buổi ấy. Giá ước chừng được báo trước khi cậu trải bài; số trừ thật được báo khi buổi xem kết thúc và nằm trong lịch sử.</li>
          <li>Không trừ tiền khi buổi xem bị từ chối, phải dừng vì lý do an toàn, hoặc khi AI bị lỗi.</li>
          <li>Tiền trà đã gửi không hoàn lại, cũng không hết hạn, cậu dùng lúc nào cũng được, nhưng chỉ để xem bài trong web và không chuyển cho người khác.</li>
          <li>Mỗi người có một lượt xem thử miễn phí. Số lượt thử mỗi tháng của cả web có hạn.</li>
          <li>Mỗi người mới tới từ link mời của cậu, ghi tên lần đầu rồi trải xong một bài, thì cậu được tặng một lượt trải một lá hoặc ba lá. Mỗi tài khoản được tặng nhiều nhất ba lượt, và lượt tặng tính chung vào số lượt miễn phí mỗi tháng của cả web. Lượt tặng không đổi thành tiền, không chuyển cho người khác. Dùng nhiều tài khoản để tự mời mình thì lượt tặng có thể bị thu lại.</li>
          <li>Gói tháng và gói năm đã mua trước đây vẫn dùng được tới ngày hết hạn, với 30 lần trải bài mỗi tháng.</li>
        </ul>
        <h2>Khi cậu cần giúp đỡ</h2>
        <p>Nếu cậu đang gặp nguy hiểm hoặc có ý định tự làm hại bản thân, hãy gọi 115 hoặc tới cơ sở y tế gần nhất, và liên hệ một người cậu tin tưởng.</p>
      </div>
    </PageShell>
  );
}
