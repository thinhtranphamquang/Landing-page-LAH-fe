# Changelog — LAH Public FE

## 2026-12-21 — Sắp xếp lại cấu trúc thư mục

- Thêm `npm test` (`node --test "src/**/*.test.js"`) và `npm run test:build` (resource-build sau build); cập nhật README, AGENTS, PROJECT_CONTEXT, hướng dẫn máy mới.
- Đổi tên test cho khớp file được test: `cartReconcile.test.js` → `cartData.test.js`; gộp `utils/videoLoop.test.js` (test `contentApiCore`) vào `services/contentApiCore.test.js`.
- Chuyển `DEPLOYMENT.md`, `STORE_API.md`, `LAH_DESIGN_SYSTEM.md` vào `docs/`; báo cáo theo ngày (`LANDING_REDESIGN_2026-11-07`, `PERFORMANCE_2026-11-18/19`) vào `docs/history/`; sửa mọi link.
- Kiểm tra: build, `npm test` 68/68, `npm run test:build` 5/5, BE `npm test` 93/0, link Markdown hợp lệ. Chưa deploy.
## 2026-12-21 — Dọn code chết và file thừa

- Xoá `src/utils/storeData.js` (sản phẩm mẫu không ai dùng) và các mảng mẫu không dùng trong `siteData.js` (`musicItems`, `newsItems`, `newsCarouselSlides`, `videoItems`).
- Xoá section `Tour.jsx` (không render) cùng `getTourShows`/`transformTourShow` (BE không mount `/tour`).
- Xoá `public/videos/lah-video-teaser.mp4` (68 MB, chỉ dữ liệu mẫu tham chiếu) và `public/artist-intro.jpg` (trùng `src/assets/images/artist-intro.jpg`, không được dùng).
- Kiểm tra: build, FE unit 68/68, resource-build 5/5, BE `npm test` 93/0 (test hợp đồng chéo repo). Chưa xem trên trình duyệt. Chưa deploy.

## 2026-12-08 — Hiện email nhận hàng khi thanh toán

- `CheckoutPage.jsx`: dưới mã QR và trên các trạng thái đã thanh toán, hết hạn, cần kiểm tra hiện "Download links go to <email>" kèm link mailto hỗ trợ có sẵn mã đơn. Email lấy từ form và lưu cùng đơn đang chờ trong sessionStorage (API không trả lại email); hợp đồng API không đổi.
- Kiểm tra: FE unit 68/68, build, resource-build 5/5. Chưa xem giao diện trên trình duyệt. Đã lên Production (`release` `aeb8067`, PR #70 → #71).

## 2026-12-01 — Ẩn bộ chọn ngôn ngữ ở footer

- `Footer.jsx`: bỏ dropdown EN/VI/JP (chưa có bản dịch nên chọn không có tác dụng). Giữ `languageOptions` và CSS `.language-switcher` cho lúc làm tính năng dịch sau go-live.
- Kiểm tra: build, FE unit 68/68, resource-build 5/5; QA trình duyệt Vite local `/store` ở desktop và 375: footer còn link Refunds & Support, email hỗ trợ, bản quyền; không tràn ngang, không lỗi console. Chưa deploy.

## 2026-12-01 — Bỏ link chính sách giả ở footer

- `footerLinks` (`src/utils/siteData.js`): bỏ Privacy Policy, Cookie Policy, Cookie Choices (đều trỏ `#`), chỉ giữ "Refunds & Support". Link Privacy sẽ quay lại khi trang chính sách quyền riêng tư được phát hành (chủ dự án chọn go-live trước, làm Privacy trong 1–3 ngày).
- Kiểm tra: build, FE unit 68/68, resource-build 5/5. Chưa deploy.

## 2026-12-01 — Trang Refunds & Support

- Trang mới `/refund-policy` (`src/pages/RefundPolicyPage.jsx`, `src/styles/policy.css`, lazy-load), song ngữ Anh/Việt theo nội dung chủ dự án duyệt 01/12: không hoàn tiền khi đổi ý; gửi lại hoặc hoàn 100% khi không giao được trong 3 ngày làm việc, sai/lỗi file, chuyển trùng/thừa, chuyển sau khi QR hết hạn, Đặt trước huỷ hoặc trễ quá 30 ngày; yêu cầu qua email hỗ trợ trong 7 ngày, trả lời trong 3 ngày làm việc, hoàn tiền trong 7 ngày làm việc. Người bán Lê Anh Huy; chưa công khai địa chỉ/SĐT (chủ dự án quyết định bổ sung sau).
- Footer thêm link "Refunds & Support" và email hỗ trợ; ô đồng ý ở Checkout dẫn tới chính sách (tab mới) và có dòng email hỗ trợ. Ba link Privacy/Cookie vẫn `#` (việc riêng).
- Codex viết trang, Claude review. Kiểm tra: build, FE unit 68/68, resource-build 5/5; QA trình duyệt trên Vite local (proxy API Production, không tạo đơn) ở 1440 và 375: một H1, phần tiếng Việt có `lang="vi"`, không tràn ngang, không lỗi console, link chính sách ở Checkout mở `/refund-policy`. Chưa deploy.

## 2026-11-30 — Giỏ hàng: sản phẩm số luôn số lượng 1

- Giỏ hàng hiện "1 download" thay cho nút +/− với sản phẩm DIGITAL; `addItem`/`increaseItem` không tăng quá 1; `sanitizeCart` và `reconcileCart` (`src/utils/cartData.js`) đưa giỏ cũ trong localStorage về 1. Đi cùng thay đổi BE tính PDF một lần mỗi đơn.
- Codex viết thay đổi, Claude review. Kiểm tra: build, FE unit 68/68, resource-build 5/5, BE `test:db` 166/166 (gồm contract FE). Chưa QA trình duyệt (DB test local không có sản phẩm). Chưa deploy.

## 2026-11-30 — Tự ẩn danh mục Store chưa có sản phẩm

- `getActiveCategories` (`src/services/storeApiCore.js`): lấy `/categories` và `/products`, chỉ giữ danh mục có ít nhất một sản phẩm. Không đọc được danh sách sản phẩm thì giữ mọi danh mục; lỗi `/categories` vẫn báo lỗi như cũ.
- Trang Store chỉ hiện tab có hàng (hiện chỉ còn MUSIC, MERCH ẩn); link cũ `/store?category=merch` tự chuyển sang danh mục đầu tiên có hàng và sửa URL. Section STORE trang chủ cũng ẩn nút MERCH sau khi API trả lời (lỗi thì giữ cả hai nút).
- Khi có sản phẩm MERCH đầu tiên, tab và nút tự hiện lại, không cần sửa code. Không đổi API/contract; `getCategories` giữ nguyên (BE baseline test vẫn import).
- Kiểm tra: build, FE unit 66/66 (3 test mới), resource-build 5/5, BE `tests/baseline.test.cjs` 34 pass/1 skip; browser QA 1440 và 375 trên Vite local proxy tới API Production: trang chủ chỉ còn nút MUSIC, `/store?category=merch` chuyển về MUSIC kèm sản phẩm, không lỗi console, không tràn ngang.

## 2026-11-30 — Giỏ hàng tự đối chiếu với server

- Lỗi: giỏ lưu trong localStorage nên sản phẩm bị xoá/hết hàng trong Admin vẫn nằm trong giỏ, Checkout báo "Some items are no longer available" và bắt khách tự bấm Remove; giá/tên/ảnh cũ cũng giữ nguyên.
- `CartProvider` gọi `/api/checkout/quote` (đã có, chỉ tính giá, không tạo đơn) khi trang commerce mở và mỗi khi đổi sản phẩm/số lượng (trễ 300 ms, huỷ nếu giỏ đổi giữa chừng). Sản phẩm nằm trong `unavailableIds` bị bỏ khỏi giỏ; sản phẩm còn lại nhận tên, loại, giá, ảnh mới nhất; số lượng giữ nguyên; lỗi mạng/server thì giỏ không đổi.
- Thông báo `CartRemovedNotice` ở giỏ hàng và Checkout: "\"…\" is no longer available and was removed from your cart.", có nút đóng, tự ẩn khi thêm sản phẩm mới.
- Hàm thuần `reconcileCart` trong `src/utils/cartData.js`, test `src/utils/cartReconcile.test.js`. Không đổi API/contract; giá vẫn do server tính lại khi tạo đơn.
- Kiểm tra: build, unit 63/63, resource-build 5/5; browser QA trên Vite local proxy tới API Production với giỏ cũ chứa `ai-ngo-i-anh-test` (đã xoá) và `ai-ngoai-anh-tab` giá cũ: sản phẩm cũ bị bỏ kèm thông báo, sản phẩm mới cập nhật 200.000 ₫, form thanh toán hiện bình thường; một lần gọi quote mỗi lần tải trang; desktop 1440 và mobile 375.

## 2026-11-30 — Video tự dùng thumbnail YouTube khi chưa có poster

- Slide VIDEO trong carousel NEWS và ảnh nền section VIDEO dùng component mới `VideoPoster`: ưu tiên poster upload trong Admin, nếu không có thì lấy thumbnail YouTube của chính video (`maxresdefault` 1280×720, thiếu thì `hqdefault`), không có gì thì không hiện ảnh như trước.
- YouTube trả ảnh xám 120×90 (status 404 nhưng vẫn `load`) khi thiếu thumbnail, nên ảnh ≤ 120px từ `i.ytimg.com` được coi là thiếu và chuyển sang nguồn kế tiếp.
- Helper `getYouTubeThumbnail`, `getVideoPosterCandidates` trong `src/utils/media.js`, test `src/utils/videoPoster.test.js`. Không đổi API/contract hay dữ liệu CMS; ảnh là thumbnail thật của video, không phải sample.
- Kiểm tra: build, unit 59/59, resource-build 5/5; browser QA 1440 và 375 trên Vite local proxy tới API Production: slide NEWS hiện thumbnail 1280×720, section VIDEO có poster dưới teaser, không tràn ngang.

## 2026-11-30 — Quy tắc commit

- `AGENTS.md`: thêm quy tắc Conventional Commits và yêu cầu mọi nội dung đưa lên GitHub (commit, tên nhánh, PR, comment review) viết bằng tiếng Anh; tài liệu trong repo vẫn tiếng Việt. Quy tắc giống nhau ở ba repo.
- Chỉ tài liệu: không đổi runtime. Kiểm tra diff và secret; không chạy lại app suites.

## 2026-11-30 — Trang sản phẩm chia 50/50

- Người dùng duyệt trong chat: trang sản phẩm đổi từ 2 cột lệch (~61/39, trải hết màn hình) sang 2 cột bằng nhau trong khung giữa tối đa 72rem, khoảng cách 2–4rem.
- Khung ảnh ôm sát ảnh (viền mảnh, nền trắng), bỏ dải nền be hai bên; ảnh vẫn hiện trọn. Cột thông tin sticky trên desktop; mobile giữ một cột như cũ.
- Chỉ `commerce.css`, không đổi API/cart/checkout. Kiểm tra: build, 56/56 unit, resource-build 5/5; browser QA 1920, 1440 và 375 trên Vite local proxy tới API Production.

## 2026-11-30 — Sửa giao diện Store/Product/Checkout/Cart trước go-live

- Store: bấm lại tab đang chọn không còn làm trống danh sách ("No products found"); card hiện giá; ảnh hiện trọn (contain) thay vì bị cắt.
- Product: thêm link "← Back to Store"; ảnh hiện trọn; sản phẩm DIGITAL ẩn ô số lượng (luôn thêm 1) và ghi "Delivery:" thay "Ships on:".
- Checkout: nền chia đôi chỉ nằm sau hai cột, không lem xuống footer/navbar; bỏ khối "LAH Official Store" lặp với navbar và nhãn "Checkout" thừa; link Back to Store có style; mobile giữ giá cùng hàng với tên sản phẩm.
- Cart sidebar: nút −/+/xoá to hơn, gom thành pill và canh hai đầu; DIGITAL ghi "Delivery:".
- A11y: tiêu đề "S T O R E", "C H E C K O U T", "Y O U R C A R T" có tên đọc bình thường cho trình đọc màn hình (chữ giãn chỉ hiển thị).
- Không đổi API/cart/checkout contract, BE hay CMS. Kiểm tra: `npm run build`, 56/56 unit, resource-build 5/5; browser QA desktop 1440 và mobile 375 trên Vite local proxy tới API Production (chỉ GET/quote, không tạo đơn). Chưa kiểm trên Production/Preview Vercel và thiết bị thật.

## 2026-11-27 — Dọn docs lỗi thời (P1)

- `docs/NEW_DEVICE_SETUP.md` (giống nhau ở ba repo): bỏ SHA lịch sử, nhắc `CLAUDE.md`/`docs/history/`, thêm nhóm env checkout/media.
- Cập nhật `PROJECT_CONTEXT.md` (bỏ SHA/PR đợt cũ, thêm CDN media), `STORE_API.md` (contract checkout SePay/VietQR, digital-only).
- Gỡ `.env` khỏi Git (giá trị là URL localhost trùng mặc định trong code; file local giữ nguyên, `.gitignore` đã chặn `.env*`). Xoá `export_tree.txt` lỗi thời từ 29/05.
- Chỉ tài liệu/tệp không dùng ở runtime. Kiểm tra link/path, file chung và secret; không chạy lại app suites.

## 2026-11-27 — Cấu trúc docs cho agent

- `docs/PROJECT_HANDOFF.md` viết lại thành snapshot hiện trạng (ghi đè, không ghi nối tiếp); nhật ký cũ chuyển sang `docs/history/PROJECT_HANDOFF_LOG_2026-11.md` (thêm ghi chú lưu trữ, đóng băng, giống nhau ở ba repo).
- Thêm `CLAUDE.md` track trong repo, chỉ nạp `@AGENTS.md`; thêm quy tắc cập nhật handoff vào AGENTS. Cập nhật guardrail redesign Public FE trong AGENTS/PROJECT_CONTEXT/README/LAH_DESIGN_SYSTEM.
- Chỉ tài liệu: không đổi runtime, env, cloud hay CMS. Kiểm tra link/path, đồng nhất file chung và secret; không chạy lại app suites.

## 2026-11-08 — Bàn giao dự án và thiết lập máy mới

- Bổ sung/cập nhật AGENTS, PROJECT_CONTEXT, docs/PROJECT_HANDOFF và docs/NEW_DEVICE_SETUP để phiên mới có đủ context ngay trong Git, không phụ thuộc lịch sử chat/file root máy cũ.
- Đồng bộ trạng thái tính năng đã merge, Storage/migration đã áp dụng và giới hạn nghiệm thu video Production; chỉnh mô tả scaffold/API/auth lỗi thời. Các mục cũ bên dưới là lịch sử theo ngày, không phải yêu cầu chạy lại migration/merge.
- Chỉ tài liệu: không đổi runtime, secrets, dữ liệu CMS hoặc cấu hình cloud. Kiểm tra diff/link/path/scripts và dữ liệu nhạy cảm; không chạy lại app suites. Git merge không thay thế live video acceptance.

Ghi nhận theo ngày Asia/Bangkok (UTC+7). Kết quả deployment được ghi riêng bên dưới.

## 2026-11-08 — Chuẩn bị cập nhật PR landing và video loop

- Người dùng đã duyệt thử local và yêu cầu commit/push/PR. Cập nhật PR landing hiện có trên `codex/landing-redesign`, bao gồm feedback Hero gọn, nền MP4/WebM sạch UI YouTube và hai mốc loop do Admin quản lý.
- Build + 39/39 tests; browser 13/13 luồng Admin→DB→landing và 5/5 upload edge đã đạt với PostgreSQL local/Auth-Storage giả lập. Không đổi runtime sau kiểm thử ở lượt đóng gói này.
- Release theo thứ tự bucket/migrations + backend, Admin, rồi FE main→release. Không gắn clip QA vào CMS Production; khi chưa cấu hình teaser thật, VIDEO dùng poster và Play YouTube.

## Chưa phát hành — 2026-11-07 — Đoạn lặp do Admin chọn

- Đọc `teaserStartSeconds`/`teaserEndSeconds` từ CMS và resolve video upload sang API origin. Nền bắt đầu đúng mốc, seek về đầu đoạn khi tới mốc cuối; kiểm tra phạm vi theo duration thực tế, không lóe frame đầu trước khi seek.
- Bản ghi cũ chưa có hai mốc dùng15giây đầu. Giữ Play mở fullYouTube, poster khi lỗi/reduced motion, offscreen/hidden/modal stop, không Pause nền hoặc YouTube background.
- Tích hợp thuộc bản sửa local ba repo; chưa commit, push, tạo/cập nhật PR hoặc deploy.

## Chưa phát hành — 2026-11-07 — Hero gọn và nền video không có YouTube UI

- Bỏ tên/OFFICIAL SITE/Explore ở Hero theo xác nhận người dùng; giữ logo LAH, ảnh và H1 cho trình đọc màn hình. Metadata tìm kiếm không đổi.
- VIDEO chỉ phát clip MP4/WebM trong teaserUrl, muted/loop toàn bộ file và không controls/Pause. YouTube chỉ mở trong modal khi bấm Play. Bỏ background iframe/API loader, không còn tự chuyển sang YouTube nếu clip thiếu/hỏng; dùng poster và giữ Play.
- Độ dài và đoạn lặp do file clip quyết định, không còn giới hạn cứng15giây. Giữ reduced motion và offscreen/hidden/modal stop. Clip demo local cắt00:05–00:20 từ asset có sẵn, không ghi nội dung CMS thật hoặc thêm fallback mẫu vào ứng dụng.
- Theo yêu cầu mới: chỉ sửa local; chưa commit/push/cập nhật PR hoặc deploy đợt này.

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

Chi tiết: [STORE_API.md](docs/STORE_API.md) và [nhật ký liên repo](https://github.com/thinhtranphamquang/Landing-page-LAH-be/blob/codex/backend-baseline-auth/docs/LAH_CHANGES_2026-11-06.md).
