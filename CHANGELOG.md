# Changelog — LAH Public FE

Ghi nhận theo ngày Asia/Bangkok (UTC+7). Kết quả deployment được ghi riêng bên dưới.

## 2026-11-06 — Sửa cấu hình Vercel production

- Thêm SPA rewrite cho deep links Store và newsletter; giữ nguyên thiết kế.
- Production `VITE_API_URL=https://api.leeanhhuy.com/api`; API không còn trỏ sai root.
- Loại env/private artifacts khỏi upload CLI bằng `.vercelignore`.
- Build đạt. Backend production đã kiểm tra DB/CMS 200; nội dung Published hiện rỗng.
- Xem `DEPLOYMENT.md` về nhánh Production và quy trình release.

## 2026-11-06 — Xác nhận và hủy newsletter

- Form đăng ký giải thích bước xác nhận và sự đồng ý nhận tin; chỉ báo thành công khi API trả `accepted: true`.
- Thêm `/newsletter/confirm` và `/newsletter/unsubscribe` theo thiết kế Raleway/lime hiện tại.
- Token nằm trong URL fragment, chỉ gửi bằng POST khi người dùng bấm nút; xóa fragment sau khi thành công, đặt no-referrer.
- Có trạng thái đang xử lý, thành công, link sai/hết hạn, giới hạn yêu cầu và lỗi server; không fallback dữ liệu local.
- Bổ sung kiểm thử service, cập nhật tài liệu tích hợp và ignore artifact Playwright.
- **Build + 51/51 tests PASS**. Browser kiểm tra 375×812 và 1440×900, signup → Pending, confirm → Active, unsubscribe → Unsubscribed; link GET không tự kích hoạt.
- Email Gmail thật và confirmation qua backend/Supabase đã kiểm chứng với sự tham gia của người dùng.

## 2026-11-06 — Baseline được đưa lên GitHub cùng đợt

- `409b7f0`: Public Store đọc API thật, giữ đầy đủ thông tin sản phẩm, phân biệt empty/not-found/error và bỏ sample fallback.
- `547e9bd`: CMS Public chỉ Published; signup server-backed; Store/cart hiển thị VND, phân loại digital/physical và review giỏ bằng giá server.
- Giữ nav NEWS/MUSIC/VIDEO/NEWSLETTER/STORE và thiết kế đã duyệt. Checkout/payment/giao PDF chưa được mở.

## Khi triển khai

- Cấu hình `VITE_API_URL`; backend cấu hình origin HTTPS cho email links. Host phải phục vụ SPA ở hai route newsletter mới.
- Không đưa key Resend, token signing secret, DB password hoặc service-role key vào Vite.
- Hiện chưa có công cụ soạn/gửi campaign, thanh toán hoặc đơn hàng hoàn chỉnh.

Chi tiết: [STORE_API.md](STORE_API.md) và [nhật ký liên repo](https://github.com/thinhtranphamquang/Landing-page-LAH-be/blob/codex/backend-baseline-auth/docs/LAH_CHANGES_2026-11-06.md).
