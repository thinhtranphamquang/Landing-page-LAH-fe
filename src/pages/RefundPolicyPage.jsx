import React, { useEffect } from "react";
import { CookieBanner } from "../components/elements/CookieBanner";
import { Footer } from "../components/layout/Footer";
import "../styles/policy.css";

function SupportEmail() {
  return <a href="mailto:huytackebong2004@gmail.com">huytackebong2004@gmail.com</a>;
}

export default function RefundPolicyPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Refunds & Support — LAH";
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <div className="policy-page">
      <main className="policy-document">
        <nav aria-label="Site navigation">
          <a href="/store">Back to store</a>
          <a href="/">Home</a>
        </nav>

        <h1>Refunds &amp; Support</h1>
        <p>This policy applies to digital products (PDF files such as tabs and sheet music) sold at <a href="/store">www.leeanhhuy.com/store</a>. Seller: Lê Anh Huy. Contact: <SupportEmail />.</p>

        <h2>How digital products are delivered</h2>
        <p>After we confirm your payment, you receive an email with a personal download link for each item. Each link works for 30 days, up to 5 downloads. Pre-order items are emailed when they are released.</p>

        <h2>Change of mind</h2>
        <p>Digital files cannot be returned, so we do not refund a change of mind after payment, even if the file has not been downloaded.</p>

        <h2>When we fix it or refund you</h2>
        <ul>
          <li>You paid but did not get the email, or the link does not work: we check and resend it. If we cannot deliver within 3 working days, we refund 100%.</li>
          <li>You received a wrong or broken file: we send the right file. If we cannot fix it, we refund 100%.</li>
          <li>You paid twice for one order, or paid too much: we refund the duplicate or extra amount.</li>
          <li>You paid after the QR code expired: you choose to receive the product or get a refund.</li>
          <li>A pre-order is cancelled, or is more than 30 days late: we refund 100% if you ask.</li>
        </ul>

        <h2>Not covered</h2>
        <ul>
          <li>a change of mind after payment</li>
          <li>links that expired or ran out of downloads because the files were not downloaded within 30 days (contact us and we will look at resending)</li>
          <li>transfers with the wrong note or to the wrong account that are not reported to us (send us your receipt and we will help trace it).</li>
        </ul>

        <h2>How to ask for help or a refund</h2>
        <p>Email <SupportEmail /> within 7 days of payment with:</p>
        <ul>
          <li>your order code (starts with LAH, shown in the confirmation email and on the payment page)</li>
          <li>the email address you ordered with</li>
          <li>your transfer receipt if you did not get an email</li>
          <li>a short description of the problem.</li>
        </ul>
        <p>We reply within 3 working days. Refunds are sent by bank transfer to the account you paid from within 7 working days after we confirm them. There is no refund fee.</p>

        <h2>Personal use</h2>
        <p>Products are for personal use only. Do not share, resell or re-upload the files or download links. Your download links are personal; please do not share them.</p>
        <p><small>Last updated: <time dateTime="2026-12-01">1 December 2026</time>.</small></p>

        <section lang="vi" aria-labelledby="policy-vi-title">
          <h2 id="policy-vi-title">Chính sách hỗ trợ và hoàn tiền</h2>
          <p>Chính sách áp dụng cho sản phẩm số (file PDF như tab, bản nhạc) bán tại <a href="/store">www.leeanhhuy.com/store</a>. Người bán: Lê Anh Huy. Liên hệ: <SupportEmail />.</p>

          <h3>Giao hàng</h3>
          <p>Sau khi xác nhận đã nhận đủ tiền, bạn nhận email chứa link tải riêng cho từng sản phẩm. Mỗi link dùng được trong 30 ngày, tối đa 5 lượt tải. Sản phẩm Đặt trước được gửi qua email khi phát hành.</p>

          <h3>Đổi ý</h3>
          <p>File số không thể trả lại, vì vậy chúng tôi không hoàn tiền khi bạn đổi ý sau khi thanh toán, kể cả khi chưa tải file.</p>

          <h3>Được hỗ trợ hoặc hoàn tiền khi</h3>
          <ul>
            <li>Đã chuyển tiền nhưng không nhận được email, hoặc link không mở được: kiểm tra và gửi lại link; nếu không giao được trong 3 ngày làm việc, hoàn 100%.</li>
            <li>Sai file hoặc file lỗi: gửi lại đúng file; nếu không khắc phục được, hoàn 100%.</li>
            <li>Chuyển tiền hai lần cho một đơn hoặc chuyển thừa: hoàn khoản trùng hoặc phần thừa.</li>
            <li>Chuyển tiền sau khi mã QR đã hết hạn: bạn chọn nhận sản phẩm hoặc được hoàn tiền.</li>
            <li>Sản phẩm Đặt trước bị huỷ hoặc trễ quá 30 ngày: hoàn 100% nếu bạn yêu cầu.</li>
          </ul>

          <h3>Không áp dụng</h3>
          <ul>
            <li>đổi ý sau khi thanh toán</li>
            <li>link hết hạn hoặc hết lượt do không tải trong 30 ngày (liên hệ để được xem xét gửi lại)</li>
            <li>chuyển khoản sai nội dung hoặc sai số tài khoản mà không báo (gửi biên lai để được hỗ trợ tra soát).</li>
          </ul>

          <h3>Cách yêu cầu</h3>
          <p>Gửi email tới <SupportEmail /> trong vòng 7 ngày kể từ ngày thanh toán, kèm mã đơn hàng (bắt đầu bằng LAH, có trong email xác nhận và trang thanh toán), email đã dùng khi đặt hàng, ảnh biên lai chuyển khoản (nếu chưa nhận được email) và mô tả ngắn vấn đề.</p>
          <p>Chúng tôi trả lời trong 3 ngày làm việc. Khoản hoàn tiền được chuyển khoản về đúng tài khoản đã thanh toán trong 7 ngày làm việc sau khi xác nhận, không thu phí.</p>

          <h3>Sử dụng cá nhân</h3>
          <p>Sản phẩm chỉ dùng cho mục đích cá nhân. Không chia sẻ, bán lại hay đăng tải lại file hoặc link tải. Link tải là link riêng của bạn.</p>
          <p><small>Cập nhật lần cuối: <time dateTime="2026-12-01">01/12/2026</time>.</small></p>
        </section>
      </main>
      <Footer />
      <CookieBanner />
    </div>
  );
}
