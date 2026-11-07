# Changelog — LAH Public FE

Ghi nhận theo ngày Asia/Bangkok (UTC+7). Kết quả deployment được ghi riêng bên dưới.

## 2026-11-07 — Redesign landing trên React/Vite

- Feedback tiếp theo: chuyển section nhanh hơn (240ms +80ms release), bỏ CSS smooth chồng lên RAF. VIDEO phủ nền toàn section, lặp15giây đầu tắt tiếng; NEW VIDEO/tên/Play đặt giữa, popup giữ bản đầy đủ có tiếng. Giữ Pause/Start, reduced motion/poster, offscreen/hidden/modal stop; View More/trang video để sau.

- Người dùng duyệt hướng prototype: giữ Raleway, ảnh sân khấu và logo LAH; bố cục thoáng với nền lime hữu cơ, navigation cố định desktop và menu toàn màn hình mobile. Áp dụng quy trình clone-website vào React/Vite/CSS hiện có, không nhập framework hoặc tài sản Fuji Kaze.
- Hero có tên nghệ sĩ và Explore; NEWS giữ carousel dùng CMS Published, ảnh dọc/ngang đầy đủ. MUSIC giới thiệu từng release với điều khiển có giới hạn, bỏ lặp bản sao cùng bài; Stream/MV/Shop tiếp tục độc lập.
- VIDEO giữ preview muted và modal có tiếng; NEWSLETTER có typography/form mới, autofill và consent; STORE dùng hai category thật. Footer landing không còn language selector/legal links giả, social không hiện Apple Music khi chưa có URL. Cookie notice bỏ nhãn Japanese và không hứa mở preferences khi nút chỉ đóng notice.
- CSS redesign tách riêng cho Home, giữ layout Store/Checkout/email action. Menu hỗ trợ focus/Escape; desktop cuộn 480ms, nhường cuộn tự nhiên cho trang có section cao, màn hình nhỏ, reduced motion và footer. Không sửa API/Auth/Admin/DB hoặc mở payment.
- Bỏ 16 kiểm tra snapshot chuỗi CSS/markup của thiết kế cũ; giữ 37 kiểm tra hành vi/data. Bằng chứng browser và giới hạn trong `docs/LANDING_REDESIGN_2026-11-07.md`.

## 2026-11-07 — Tên website và tiêu đề trình duyệt

- Theo vị trí trong ảnh Google đã được người dùng xác nhận: title/tiêu đề lớn đổi từ Artist Landing Page thành `Lee Anh Huy`; tên nhỏ phía trên URL là `Lee Anh Huy OFFICIAL SITE`, khai báo qua application-name, og:site_name và WebSite JSON-LD. Tab trình duyệt dùng title `Lee Anh Huy`.
- Thêm mô tả ngắn và metadata chia sẻ thống nhất. Giữ nguyên logo/favicon hiện tại, giao diện và các luồng CMS/media/newsletter/store.
- Google tự chọn site name/title link và cần crawl lại sau khi release; cập nhật metadata không đổi kết quả tìm kiếm tức thì hoặc bảo đảm cách Google trình bày.

## 2026-11-07 — Ảnh NEWS, link âm nhạc và phát video

- NEWS hiển thị ảnh từ CMS; ảnh ngang/dọc giữ tỷ lệ, bài không ảnh vẫn dùng bố cục chữ. Điều chỉnh carousel desktop/mobile theo nội dung thật, giữ Raleway và màu LAH; tham khảo bố cục Fuji Kaze, không sao chép tài sản.
- Âm nhạc tách Stream (`streamUrl`), View More (`youtubeUrl`) và Shop tùy chọn; hiển thị tên nền tảng. Không dùng link Stream thay cho MV khi chưa nhập `youtubeUrl`.
- VIDEO tự phát YouTube tắt tiếng khi vào vùng xem nếu không có clip MP4/WebM riêng; clip lỗi chuyển sang YouTube. Dừng preview khi rời vùng xem, ẩn tab hoặc mở modal; tôn trọng reduced motion và có điều khiển thủ công. Preview bắt đầu lại khi quay lại vùng xem.
- VIDEO và NEWS dùng chung modal có focus/Escape/đường dẫn YouTube dự phòng. Iframe gửi origin qua `strict-origin-when-cross-origin`, sửa nguyên nhân thiếu Referer gây lỗi 153; giữ chính sách no-referrer toàn trang cho newsletter.
- Kiểm chứng local: 53/53 tests + build; Chromium 375/768/1024/1440 px, ảnh đầy đủ, link độc lập, YouTube thật phát muted, MP4 local, offscreen pause, reduced motion, lỗi API/Retry và modal. Chưa kiểm tra thiết bị iOS/Android thật hoặc triển khai Production.
- Release backend hỗ trợ `youtubeUrl` trước Admin mới; không tự sửa link nội dung Production. Xem root handoff mục 36.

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
