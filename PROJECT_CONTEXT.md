# LAH Public FE — Project context

Cập nhật 19/11/2026 (source nhánh hiệu năng; các mốc cloud bên dưới có ngày riêng). Đây là context hiện hành, thay các mô tả scaffold/mock cũ. Đọc [bàn giao liên repo](docs/PROJECT_HANDOFF.md), [máy mới](docs/NEW_DEVICE_SETUP.md) và [design system](LAH_DESIGN_SYSTEM.md).


Đợt hiệu năng 18/11: [thay đổi, kiểm chứng và giới hạn](docs/PERFORMANCE_2026-11-18.md). Video nền dùng clip cắt sẵn, lặp toàn file; bỏ chọn mốc trong Admin. Đợt này đã merge theo snapshot Production trong bàn giao ngày 19/11.

## Vai trò và source

Public website nghệ sĩ Lee Anh Huy: landing, Store, cart, checkout quote, newsletter action pages. Admin đã tách hoàn toàn sang `Landing-page-LAH-admin`; backend ở `Landing-page-LAH-be`.

- React/Vite, JSX; `src/App.jsx` routing thủ công, không react-router.
- `src/pages/`, `src/components/sections/`, `src/components/layout/`: UI.
- `src/styles/global.css`: style nền; `landing.css` và `landing-secondary.css`: Home redesign.
- `src/services/`: API client/service thật; `src/utils/siteData.js` và carousel helpers chuẩn hóa dữ liệu CMS; không còn mock client làm nguồn chính.
- `src/context/CartContext.jsx`: cart localStorage `lah-store-cart`; đây là trạng thái giỏ cục bộ, không phải order đã lưu server.
- `index.html`: title/site metadata. Tên trang Lee Anh Huy, site name Lee Anh Huy OFFICIAL SITE; logo LAH chưa thay.

## Routes và dữ liệu

| Route | Chức năng |
| --- | --- |
| `/` | Hero, NEWS, MUSIC, VIDEO, NEWSLETTER, STORE CTA |
| `/store` | Product grid/filter từ backend |
| `/store/product/:id` | Chi tiết sản phẩm theo ID thật |
| `/store/checkout` | Contact/cart review và quote server, chưa payment |
| `/newsletter/confirm` | Explicit POST xác nhận token, GET không đổi consent |
| `/newsletter/unsubscribe` | Explicit POST hủy đăng ký |

Không còn `/admin` implementation trong public routing. Vercel SPA rewrite hỗ trợ deep link. Env đúng: `VITE_API_URL`, mặc định `http://localhost:3001/api`; Production `https://api.leeanhhuy.com/api`. Không bỏ `/api`, không dùng tên cũ VITE_API_BASE_URL.

## Hành vi được duyệt

- Raleway/lime/off-white/ink, CSS thủ công, không UI framework. Tham khảo Fuji Kaze nhưng dùng ảnh/logo/nội dung LAH; không sao chép tài sản/font riêng của nguồn.
- Hero chỉ ảnh/logo/nav; bỏ tên/OFFICIAL SITE/Explore nhìn thấy, giữ H1 accessibility. Desktop rail hai bên, mobile menu toàn màn hình có focus/Escape.
- Desktop snap 240 ms +80 ms release khi tất cả section vừa viewport. Nội dung dài/mobile/reduced motion cuộn tự nhiên; không cắt footer hoặc nội dung quá cao.
- NEWS tối đa 10 slide hỗn hợp Published, ảnh contain và summary dài cuộn riêng. MUSIC một release tại một thời điểm, Stream dùng streamUrl, View More dùng youtubeUrl riêng, Shop tùy chọn.
- VIDEO full-section native MP4/WebM muted, lặp toàn file đã cắt sẵn trước upload; bỏ qua mốc cắt legacy từ Admin. Không YouTube background/Pause. Play full YouTube modal độc lập; poster khi thiếu/lỗi/reduced motion, dừng khi offscreen/hidden/modal. View More/trang video để sau.
- Không local sample fallback để che empty/API lỗi. Sau Admin save/publish, reload/đổi trang để đọc dữ liệu mới, chưa realtime.

## Store/newsletter và giới hạn

Store dùng whole VND, DIGITAL/PHYSICAL và AVAILABLE/PRE_ORDER/SOLD_OUT. Cart lưu local chỉ là ý định mua; quote nhận ID/quantity rồi backend tính lại giá/trạng thái. Physical/mixed shippingFee/total chưa có, không tự miễn phí. Checkout/MoMo/IPN đóng 503; chưa order/thanh toán/PDF/email fulfillment. Không phục hồi UI payment mock từ lịch sử.

Newsletter đã lưu server, Resend confirmation và explicit confirm/unsubscribe, Production flow đã được kiểm chứng 06/11. Không campaign hoặc tự kích hoạt người đăng ký; lỗi API phải hiển thị thật.

## Tối ưu tài nguyên 19/11/2026 — đã merge tính năng, bổ sung tài liệu

Nhánh `codex/landing-resource-loading`, baseline main `ea54f86` có tree giống Production release `35d00c7`. Hero dùng WebP desktop/portrait và preload theo route/viewport trước CSS; `vite.config.js` lấy API origin từ `VITE_API_URL`. Raleway/Epilogue local dùng chung; Inter theo commerce; full OFL đi cùng deploy ở `/licenses/`. App lazy-load Store/Product/Checkout/newsletter action, có loading/error retry; CartProvider thuộc CommerceLayout. `commerce.css` và `newsletter-action.css` đi cùng chunk, CSS dùng chung giữ global. Vercel cache một năm chỉ cho namespace Vite `/assets/fingerprinted/` với hash 8 ký tự và allowlist extension; asset thiếu không rewrite sang HTML. Chi tiết đo/giới hạn ở [báo cáo tài nguyên](docs/PERFORMANCE_2026-11-19.md). Người dùng đã merge [FE PR21](https://github.com/thinhtranphamquang/Landing-page-LAH-fe/pull/21), Git xác nhận main 463f1fa/release a27bc24. Phần bàn giao/bằng chứng Preview được gửi bằng PR tài liệu bổ sung. Không đổi video/CMS/API.

## Kiểm chứng và deployment

- `npm run build`; Node test files nằm trong `src/**`, chưa có npm test script. Cách chạy trên PowerShell có trong hướng dẫn máy mới.
- Kiểm chứng 19/11 trước commit: 40/40 Node tests + build. Browser QA và đo A/B ngày 18/11 được ghi trong [báo cáo hiệu năng](docs/PERFORMANCE_2026-11-18.md); không thay thế nghiệm thu Production.
- Vercel project `landing-page-lah-fe`, domain `www.leeanhhuy.com`, Production Branch `release`; main là Preview. FE4510440 đã READY ngày 08/11. Bằng chứng này không thay thế kiểm tra deployment ở phiên mới.
- Bucket/migration/backend cho video đã sẵn sàng; Admin PR7 đã merge. Live upload/save/publish/loop vẫn cần nghiệm thu trên Production. Các screenshot/QA scripts ignored trên máy cũ không phải dependency để build repo.

## Tài liệu tham khảo trong repo

[Store contract](STORE_API.md), [deployment](DEPLOYMENT.md), [redesign report](docs/LANDING_REDESIGN_2026-11-07.md), [reference audit](docs/research/fuji-reference-audit.md), [changelog](CHANGELOG.md). Report/changelog theo ngày là lịch sử; snapshot ở docs/PROJECT_HANDOFF.md và source thực tế quyết định hiện trạng. Khi tiếp tục, đọc AGENTS và cập nhật bằng chứng mới, không phục hồi hành vi cũ theo ghi chú lịch sử.
