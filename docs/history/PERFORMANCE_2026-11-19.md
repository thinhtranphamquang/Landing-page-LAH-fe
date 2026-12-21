# Tối ưu tài nguyên landing — 19/11/2026

## Phạm vi và trạng thái

Triển khai theo thứ tự người dùng duyệt: hero/resource hints → font local → lazy route JS/CSS → cache static assets. Nhánh `codex/landing-resource-loading`, baseline FE main `ea54f86` (tree giống Production release `35d00c7`). Đã push; người dùng đã merge [FE PR21](https://github.com/thinhtranphamquang/Landing-page-LAH-fe/pull/21) trong lượt bàn giao ngày 19/11. Git xác nhận main 463f1fa/release a27bc24; phần tài liệu/bằng chứng Preview sau commit tính năng được gửi qua PR bổ sung. BE/Admin chỉ đồng bộ `PROJECT_HANDOFF.md` và `NEW_DEVICE_SETUP.md`.

Giữ thiết kế, crop, typography, CMS contract, cart, newsletter explicit actions và video guards. Không sửa CMS thật, API/backend, private storage, schema, payment hoặc gửi email. Video public đã audit vẫn 27,831,858 bytes; đợt này không thay file đó.

## Thay đổi

1. Tạo WebP từ ảnh hero gốc, giữ JPEG để tái tạo. Desktop 2048×1368; portrait 1026×1368 dùng cùng điểm nhìn 52% khi viewport ≤900px và aspect ratio ≤3:4. Không lazy-load hero. HTML hint chọn đúng một ảnh chỉ ở `/`, sau viewport metadata và trước CSS blocking/module execution. API preconnect lấy origin từ cùng `VITE_API_URL` của client.
2. Vendored Raleway, Epilogue, Inter cùng OFL licenses, URL nguồn và SHA-256. Full OFL notices được copy từ `public/licenses` vào artifact deploy. Giữ Latin, Latin Extended, Vietnamese, các weight và `font-display: swap`. Raleway/Epilogue dùng chung vì newsletter cũng dùng Epilogue; Inter chỉ theo commerce. Không gọi Google Fonts ở runtime. Preload một font Raleway Latin; font còn lại được browser tải khi cần.
3. `React.lazy` cho Store, Product, Checkout và newsletter action. CSS commerce/email đi theo chunk; Home vẫn mount các section để giữ 3 request CMS song song và chia sẻ in-flight reads. CartProvider/CartSidebar đi cùng commerce, giữ localStorage. Loading có `role=status`; chunk lỗi có nút reload và link về Home. Import layout trực tiếp để barrel không kéo cart vào bundle Home.
4. `Cache-Control: public, max-age=31536000, immutable` chỉ cho namespace Vite dành riêng `/assets/fingerprinted/`, hash đúng 8 ký tự, allowlist JS/CSS/WOFF2/WebP/JPG/JPEG/PNG/SVG. Không đặt file mutable trong public namespace này; post-build test guard điều đó. Không áp dụng cho HTML/JSON/API/license. Asset thiếu được loại khỏi SPA rewrite để không cache nhầm HTML; deep links ứng dụng vẫn rewrite về index.

## Dung lượng và phép đo A/B

Baseline được dựng từ `git archive ea54f86`; bản sau dựng từ working tree. Hai preview local 4190/4191 dùng cùng proxy chỉ cho GET/HEAD các public endpoints; mọi ghi bị chặn. Không đổi `.env`.

Chrome 157.0.8103.79, context mới và cache disabled mỗi lần, 3 lần cho mỗi bản ở desktop/mobile, thứ tự trước/sau đảo ở lượt giữa. Desktop 1440×900 DPR1 không throttle; mobile 390×844 DPR2, 200,000 bytes/s (~1.6Mbps), latency 150ms, CPU×4. Để tách thay đổi FE khỏi biến động backend, ba collection CMS dùng cùng snapshot Published và fixture response 300ms; ảnh CMS vẫn đi qua public proxy. Không tải video ở hero.

| Chỉ số | Trước | Sau | Chênh lệch |
| --- | ---: | ---: | ---: |
| File hero desktop | 230,865 B | 110,378 B | −52.2% |
| File hero portrait | 230,865 B | 67,668 B | −70.7% |
| JS khởi tạo, file chưa nén (gồm shared chunk) | ~294.28 kB | ~276.96 kB | −5.9% |
| JS truyền qua preview | 93,990 B | 90,809 B | −3.4% |
| CSS truyền ban đầu, gồm stylesheet font cũ | ~14,990 B | 11,143 B | −25.7% |
| HTML + JS + CSS + font + hero, desktop | 467,972 B | 341,886 B | −26.9% |
| HTML + JS + CSS + font + hero, portrait | 467,972 B | 299,174 B | −36.1% |
| Hero bắt đầu request, mobile median | 1,176 ms | 253 ms | sớm hơn 923 ms |
| Hero tải xong, mobile median | 3,178 ms | 1,533 ms | sớm hơn 1,645 ms |
| Hero decode xong + frame kế tiếp, mobile median | 3,384 ms | 2,390 ms | −29.4% |
| Hero decode xong + frame kế tiếp, desktop median | 396 ms | 211 ms | −46.7% trong local |

Các byte tổng chỉ tính **tài nguyên tĩnh** nêu ở bảng, không cộng JSON/ảnh CMS/favicon fallback/video. Tất cả tài nguyên tĩnh này tải xong ở cả 12 lượt. Một số ảnh CMS còn đang tải khi kết thúc cửa sổ quan sát nên không dùng tổng mọi request làm phần trăm tải toàn trang.

Mobile hero decode từng lượt: trước `[3384, 3682, 3256]` ms; sau `[2285, 2390, 3441]` ms. Desktop: trước `[308, 396, 405]`; sau `[221, 162, 211]`. Đây là lượt đo lại sau toàn bộ sửa review, thay thế số đo thử trước đó. Hero bản mới bắt đầu trước khi CSS tải xong ở cả 6 lượt desktop/mobile; ảnh tải xong vẫn phải chờ JS render/decode/frame, nên không đánh đồng request completion với hiển thị. Một lượt mobile sau chậm hơn một số lượt trước, cho thấy không thể bảo đảm mọi lần đều nhanh hơn theo cùng tỷ lệ. Font binary được giữ nguyên; self-hosting loại bỏ bước lấy Google stylesheet và kết nối ngoài, không phải giảm dung lượng font. Tổng byte font trong local tăng nhẹ do HTTP headers khác; không quảng bá đây là giảm byte font.

Đây là benchmark local, **không phải phần trăm tốc độ toàn trang trên Production**, không phải p75 người dùng thật và không phải LCP. Hero decode/frame là phép đo riêng; cookie banner có thể trở thành phần tử LCP. Chưa đo iOS/Android thật. Cache immutable chủ yếu giúp lần quay lại; không giảm byte lần đầu.

Snapshot kết quả gọn được track tại `reports/PERFORMANCE_RESOURCE_2026-11-19.json`. Script/log/screenshot QA chi tiết nằm ở ignored `output/playwright/resource-loading-*` trên máy kiểm thử. Các lượt thử bằng relative API `/api` và API live bị biến động đã loại khỏi số liệu: client hiện resolve media bằng URL tuyệt đối; hai preview cuối dùng origin local tuyệt đối.

## Kiểm chứng

- 43/43 Node tests, không skip (40 tests hiện có + 3 kiểm tra artifact tại `scripts/resource-build.test.js`); `npm run build` thành công. Chạy build trước, sau đó `node --test` các `src/**/*.test.js` cùng `scripts/resource-build.test.js`. Không thêm runtime dependency, không đổi package/lockfile.
- Browser desktop/mobile: Home, Store, product, checkout, newsletter deep links/trailing slash; không overflow ngang; cả 10 bộ bounding box/font được kiểm tra giống bản cũ, gồm tiêu đề newsletter. Cart add → checkout → reload còn đúng item; payment vẫn disabled. PostCSS đối chiếu đủ 444 rule CSS cũ giữ nguyên selector/điều kiện/declaration sau khi tách; chỉ thêm rule loading/error.
- Confirm/unsubscribe: GET/render không gửi POST, nút mới gửi đúng một request fixture; fragment được xóa khi thành công. Không gửi email thật.
- Mô phỏng chunk Store thất bại: có fallback, nút Try again reload khôi phục route khi mạng trở lại.
- Home không tải chunk commerce/email. Hero chỉ có một request, preload trùng rendered source; non-home không tải hero. Sáu biên 375×812, 768×1024, 900×1200, 900×1199, 901×1200, 844×390 chọn đúng nguồn. Menu Escape hoạt động; reduced motion giữ cuộn tự nhiên.
- Tiếng Việt ở weight 100/300/400/500/700/900 có cùng canvas text width trước/sau. Giữ Epilogue cho logo và newsletter; font không gọi Google ở bản mới.
- A/B giữ đúng 3 collection reads, không browser runtime error, không iframe YouTube/video request ở hero.
- `@vercel/routing-utils` 6.6.1 (chỉ cài trong ignored output) validate config và matcher: generated hash assets match, HTML/API/unhashed không match, asset thiếu không vào SPA rewrite, deep links vẫn match. Không coi đây là kiểm chứng CDN đã deploy.

## Kiểm tra trước khi đưa Production

Mở local [bản trước](http://127.0.0.1:4190/) và [bản sau](http://127.0.0.1:4191/) khi hai server còn chạy. Reload ở DevTools Disable cache để so lần đầu; kiểm tra Home và các section, Store/cart/checkout và font trên mobile. Proxy chỉ đọc public content; newsletter/quote thao tác ghi không được gửi tới cloud từ preview này.

Sau khi tạo PR đã kiểm tra HTTP trên Vercel Preview tại commit runtime `bae561f`: JS/CSS/WOFF2/WebP có hash trả 200 với `public, max-age=31536000, immutable`; Home, `/store/checkout` và `/newsletter/confirm` trả HTML 200 với `public, max-age=0, must-revalidate`; asset thiếu trả 404 text/plain, không bị rewrite sang HTML. URL asset thiếu vẫn mang header immutable theo namespace. Bằng chứng: [Preview headers](../reports/PREVIEW_RESOURCE_HEADERS_2026-11-19.json). Commit bàn giao sau đó chỉ đổi tài liệu.

Chưa đo cold/repeat visit hoặc điện thoại thật trên Preview. Người dùng đã tự merge main/release trong lượt bàn giao; các phần nghiệm thu này vẫn chưa được chứng minh bởi báo cáo. Không triển khai CMS derivatives, aggregate API hoặc prerender trong đợt này.

## Quyết định trong quá trình thực hiện

- Dùng checkout sạch hiện tại và nhánh mới, giữ các preview/QA cũ; không tạo thêm worktree. Chỉ một luồng implementation nên không có xung đột file với worker khác.
- Lượt triển khai giữ thay đổi local để người dùng kiểm tra; lượt bàn giao tiếp theo đã được yêu cầu commit/push/PR. Sau đó người dùng đã merge main/release; các số đo trong báo cáo vẫn là benchmark local/Preview, không được đổi nhãn thành số đo Production.
- Giữ toàn bộ Epilogue dùng chung thay vì subset logo riêng, vì tiêu đề newsletter cũng dùng font này. Đổi lại giữ payload font cũ để bảo toàn typography.
- Sửa riêng cấu hình preview sang API URL tuyệt đối; không mở rộng scope sửa resolver API. Cố định CMS trong phép đo để so FE công bằng; đổi lại kết quả không dự đoán latency backend/Production.

## Review độc lập và sửa finding

Reviewer độc lập tìm 3 finding Important; đã sửa trong một lượt:

- Hint script đặt cuối head vẫn đợi CSS: test artifact tái hiện FAIL, chuyển script vào marker ngay sau viewport và trước CSS, test PASS; browser được đo lại.
- Matcher cache có thể nhận nhầm tên mutable/HTML: Vercel transformed route tái hiện FAIL với `/assets/site-overview.html`; namespace Vite riêng + hash 8 ký tự + allowlist extension đã PASS cho toàn bộ output và 9 negative cases (gồm HTML/JSON/unversioned/API/license).
- Full OFL notices thiếu trong dist: test artifact tái hiện ENOENT; chuyển notices sang `public/licenses`, sửa refresh script, build copy đầy đủ, test PASS.

Sau sửa: suite 43/43 green, build green. Không có finding Critical hoặc minor được hoãn. Không yêu cầu reviewer thứ hai; các regression checks và browser A/B chứng minh lượt sửa.

Reviewer không kết luận về deployed Vercel headers/repeat cache, điện thoại thật/Production LCP, hoặc live CMS/email/payment/thay video. Chấp nhận giới hạn này: cần nghiệm thu Preview/thiết bị thật trước Production; các hành động live nằm ngoài phạm vi được duyệt, fixture không chứng minh live delivery/upload.
