# LAH Design System

Last updated: 2026-11-27

## Trạng thái tài liệu — đọc trước

**Đây là baseline: thiết kế Public FE đang chạy Production**, đã được duyệt ngày 07–08/11. Từ **27/11/2026**, người dùng mở redesign Public FE.

- Khi có spec redesign được người dùng duyệt (`docs/superpowers/specs/<ngày>-landing-redesign-design.md`), spec đó thay thế các quy tắc **phần nhìn** trong file này: font, màu, layout, hero, nav, motion, button. Sau khi redesign lên Production, viết lại file này theo thiết kế mới và đưa baseline cũ sang `docs/history/`.
- Chưa có spec duyệt thì giữ đúng file này. Không tự redesign từng phần.
- **Ràng buộc không phụ thuộc thiết kế** (giữ cả khi redesign):
  - H1 cho trình đọc màn hình; keyboard/focus nhìn thấy; Escape đóng modal và trả focus về nút mở.
  - Tôn trọng `prefers-reduced-motion`.
  - Tiếng Việt không mất dấu.
  - Video nền là MP4 native, muted, lặp toàn clip; có poster fallback; dừng khi offscreen, tab ẩn hoặc mở modal. Không dùng YouTube làm nền; YouTube đầy đủ chỉ mở sau Play.
  - Chỉ dữ liệu CMS Published, không sample fallback.
  - Lazy-load Store/Product/Checkout/newsletter.
  - Contract API/cart/checkout giữ nguyên.
- Video nền hiện hành: Admin nén clip 10–20 giây, MP4 ≤ 15 MiB; landing lặp toàn bộ file. Các mốc `teaserStartSeconds`/`teaserEndSeconds` cũ bị bỏ qua. Hiện trạng chi tiết xem [bàn giao](docs/PROJECT_HANDOFF.md).

## Cập nhật redesign được duyệt — 07/11/2026

**Feedback hiện hành:** Hero bỏ tên hiển thị/OFFICIAL SITE/Explore, giữ ảnh và logo LAH; H1 chỉ dành cho trình đọc màn hình. VIDEO dùng MP4 riêng làm nền, tắt tiếng và lặp toàn bộ clip đã cắt sẵn; không có YouTube background hoặc Pause/Start. Clip thiếu/lỗi hoặc reduced motion dùng poster, Play mở YouTube đầy đủ. Dừng nền khi offscreen/tab ẩn/modal. Clip LAH trong preview local là dữ liệu xem thử, không tự gắn vào CMS thật.

**Scroll giữ bản đã duyệt:** snap240ms, release delay80ms; từng frame dùng scroll instant vì RAF đã easing. VIDEO vẫn phủ toàn section, lớp tối và NEW VIDEO/title/Play ở giữa. View More/trang danh sách video để sau.

Người dùng đã duyệt prototype Hero/NEWS: React/Vite, Raleway, logo LAH, ảnh/nội dung thật; tham khảo Fuji Kaze. Các quy tắc sau thay thế mô tả cũ tương ứng:

- Fuji live thực tế dùng Akzidenz/DNP, không phải Raleway như nhận định nguồn cũ. LAH giữ Raleway hỗ trợ tiếng Việt; không tải font/ảnh/video Fuji vào app. Audit: `docs/research/fuji-reference-audit.md`.
- Home có wrapper `landing-page`; `src/styles/landing.css` và `landing-secondary.css` nạp sau `global.css`. Store/Checkout/email action giữ layout riêng.
- Desktop >900px: rail trái/phải, Hero100svh; section khác min-height100svh nhưng tăng theo nội dung. Snap240ms chỉ bật khi mọi section vừa viewport và không reduced motion; nếu nội dung dài thì cuộn native để đọc hết. Footer và nội dung scroll bên trong vẫn truy cập được.
- Mobile <=900px: menu lime toàn màn hình, focus/Escape/đích điều hướng; scroll tự nhiên. NEWS xếp copy trên artwork, không cố giữ chiều cao nhỏ gây cắt dấu/nội dung.
- NEWS giữ tối đa10 slide hỗn hợp, artwork contain, summary dài cuộn riêng. MUSIC dùng một release feature tại một thời điểm; không nhân đôi release chạy marquee; Prev/Next khi nhiều item, Load more theo API.
- Logo LAH giữ nguyên. Hero chỉ hiện ảnh và logo/navigation; tên chỉ có trong H1 ẩn thị giác. Newsletter dùng headline “Stay in tune.”, giữ consent/confirmation. Store không dựng sản phẩm giả; chỉ hai category thật. Landing footer có thông tin nghệ sĩ/copyright/back-to-top.
- Không cam kết pixel-perfect: font, logo, ảnh LAH, số section, newsletter/store và cách cuộn khác nguồn có chủ đích.

Tài liệu này tổng hợp các quy tắc UI/UX đã chốt cho hệ sinh thái LAH. Mục tiêu là giúp Public FE, Admin FE và Backend cùng nhìn về một ngôn ngữ sản phẩm thống nhất khi tiếp tục tách repo và mở rộng tính năng.

## 1. Định Hướng Tổng Thể

LAH lấy cảm hứng trực tiếp từ tinh thần thiết kế của `fujiikaze.com`: tối giản, nhiều khoảng trống, chữ lớn rõ ràng, hình ảnh/video đóng vai trò trung tâm, điều hướng ít nhưng dứt khoát.

Đây là hướng "inspired by", không copy nguyên mẫu từng chi tiết. Những điểm LAH chọn giữ:

- Full-height section, mỗi section là một màn hình trải nghiệm riêng.
- Sidebar navigation bên trái và social rail bên phải trên desktop.
- Nền chia mảng lớn bằng màu sáng, off-white và lime.
- Typography lớn, rõ, ít decoration.
- Hình ảnh/video là nhân vật chính của bố cục.
- Motion nhẹ, dùng để định hướng chứ không gây phân tâm.

## 2. Màu Sắc

### Core Palette

| Token | Giá trị | Mục đích |
| --- | --- | --- |
| `--color-lime` | `#E4FF9C` | Nền nhận diện chính, lấy cảm hứng từ Fujii Kaze |
| `--color-ink` | `#202020` | Chữ chính, nút dark, icon |
| `--color-ink-soft` | `#2D2D2D` | Chữ body/heading phụ |
| `--color-panel` | `#F2F2F2` | Nền sáng của landing |
| `--color-muted` | `#767676` | Chữ phụ, hover overlay, state inactive |
| `--color-white` | `#FFFFFF` | Chữ trên nền tối/overlay |

### Nguyên Tắc Dùng Màu

- Public landing ưu tiên nền off-white + lime, không thêm palette quá nhiều màu.
- Lime nên là mảng nền lớn hoặc điểm nhấn, không biến mọi component thành cùng một màu.
- Nút chính dùng nền tối và chữ trắng.
- Nút phụ dùng border tối, nền trong suốt.
- Không đưa các đường viền/khung đỏ từ screenshot vào UI. Đó chỉ là annotation để giải thích.

## 3. Typography

### Font Chính

LAH chọn `Raleway` cho toàn bộ Public FE trong giai đoạn hiện tại.

Lý do:

- Raleway là lựa chọn LAH đã được duyệt; audit nguồn Fuji Kaze ghi Akzidenz/DNP, không dùng nguồn đó làm bằng chứng font Raleway.
- Raleway hỗ trợ tiếng Việt tốt hơn cho landing LAH hiện tại.
- Phù hợp với tinh thần tối giản, hiện đại, nhiều whitespace.
- Dễ đồng bộ hơn giữa Public FE, Admin FE và các tài liệu UI sau này.

### Quy Tắc Font

- `body`: Raleway, sans-serif.
- Heading lớn: Raleway, weight 700-900 tùy ngữ cảnh.
- Navigation: uppercase, letter spacing rộng vừa phải.
- Không dùng line-height quá chặt với tiếng Việt. Heading lớn nên giữ tối thiểu khoảng `1.1` để tránh mất dấu.
- Không cắt heading tiếng Việt bằng `overflow: hidden` nếu chưa có fallback rõ ràng.

## 4. Layout Landing Page

### Section System

- Mỗi section landing có chiều cao đồng bộ theo biến `--home-section-height`.
- Desktop ưu tiên trải nghiệm một section trên một viewport.
- Scroll desktop dùng behavior section snapping: khi scroll từ section này sang section kế tiếp, trang neo vào section gần nhất và tránh trượt lố.
- Mobile giữ scroll tự nhiên để tránh cảm giác bị khóa màn hình.

### Global Navigation

Public nav hiện tại giữ gọn:

- NEWS
- MUSIC
- VIDEO
- NEWSLETTER
- STORE

Không thêm lại TOUR/GALLERY/PROFILE vào Public FE nếu task không yêu cầu. Các module này vẫn có thể tồn tại trong Admin/Backend data model để phục vụ mở rộng sau.

### Desktop Rails

- Logo/brand và navigation nằm bên trái.
- Social icons nằm bên phải.
- Rails phải overlay lên nội dung nhưng không che nội dung chính.
- Màu chữ/icon có thể đổi theo theme của section, nhưng cần giữ contrast đọc được.

## 5. News Section

Section vẫn đặt tên là `NEWS`, nhưng bên trong là carousel tin tức tổng hợp. Mỗi slide chỉ đại diện một loại nội dung.

### Loại Slide

`MUSIC`

- Dùng để công bố album, EP, single, release mới.
- Layout ưu tiên headline lớn + ảnh bìa/release image.
- Actions:
  - `Stream`
  - `Shop`
  - `View More`

`NEWS`

- Dùng để công bố bài báo, thông báo, tin tức text.
- Title nên là thẻ link/action có hover overlay giống tinh thần Fujii Kaze.
- Actions:
  - `View More`

`VIDEO`

- Dùng để công bố MV/video mới.
- Thumbnail/video card có nút play nằm bên trong media.
- Actions bên dưới chỉ cần:
  - `View More`
- Khi bấm play, mở modal video.

### Carousel Behavior

- Nút mũi tên trái/phải chuyển sang slide trước/sau.
- Dot pagination tối đa 10 dot.
- Nếu admin chưa upload đủ 10 tin, chỉ hiện đúng số tin đang có.
- Khi chuyển slide có fade animation nhẹ.
- Container nội dung phải có kích thước ổn định giữa các loại slide để pagination và section không bị đẩy xuống.
- Headline tiếng Việt phải hiện đủ dấu, không bị cắt trên/dấu dòng.

## 6. Motion & Interaction

Motion của LAH nên ít nhưng có chủ đích:

- Slide transition: fade nhẹ, có thể kèm dịch chuyển rất nhỏ nếu cần.
- Section scroll: desktop snap từng section, có lock ngắn để tránh scroll lố qua nhiều section.
- Hover link NEWS: đổi nền/chữ theo kiểu editorial, không cần shadow nặng.
- Video modal: overlay tối, close rõ ràng, không làm người dùng lạc khỏi context.
- Tôn trọng `prefers-reduced-motion`; nếu user giảm motion thì tắt hoặc rút gọn animation.

## 7. Buttons & Controls

### Button Styles

Primary button:

- Nền `#202020`.
- Chữ trắng.
- Border radius pill.
- Dùng cho action chính như `View More`.

Secondary button:

- Nền trong suốt.
- Border tối.
- Chữ tối.
- Dùng cho `Stream`, `Shop`, filter/action phụ.

### Controls

- Mũi tên carousel nên đơn giản, icon/text symbol rõ, không bọc trong card nặng.
- Dot pagination nhỏ, contrast rõ, không chiếm quá nhiều chiều cao.
- Play button nằm trong video thumbnail, để người dùng hiểu ngay đây là media có thể xem.

## 8. Media

- Hình ảnh/video phải là asset thật liên quan đến nghệ sĩ, release, MV, store item.
- Tránh hình stock mơ hồ hoặc purely decorative nếu section cần người dùng nhận diện nội dung.
- Ảnh release/music nên có kích thước ổn định để layout không nhảy.
- Video thumbnail cần có overlay vừa đủ để title/play đọc được.
- Placeholder chỉ dùng tạm thời trong development; khi có CMS/backend cần thay bằng media thật.

## 9. Responsive Rules

Desktop:

- Ưu tiên layout full viewport và section snapping.
- Nội dung chính không được bị social rail/sidebar che.
- Typography có thể lớn nhưng phải có max-width và line-height an toàn cho tiếng Việt.

Tablet/mobile:

- Tắt section snap JS.
- Layout có thể stack theo cột.
- Touch target tối thiểu khoảng 44-48px cho nút quan trọng.
- Pagination và carousel controls phải nằm trong viewport, không yêu cầu horizontal scroll.

## 10. Admin FE Alignment

Admin FE không cần copy giao diện nghệ sĩ của Public FE. Admin nên ưu tiên thực dụng:

- Layout dashboard rõ, scan nhanh, thao tác lặp lại dễ dùng.
- Có thể dùng cùng font `Raleway` để đồng bộ brand, nhưng kích thước/spacing nên thực dụng hơn.
- Màu lime chỉ nên dùng làm brand accent, không nên làm nền lớn trong admin.
- CRUD cho NEWS/MUSIC/VIDEO phải tạo đủ trường để Public FE render carousel đúng quy tắc trên.

## 11. Carousel view model

Schema dưới đây mô tả ý tưởng view model lịch sử, không phải payload gửi API. Contract thực tế nằm ở services/siteData và backend schemas; CMS dùng Draft/Published, Music có streamUrl/youtubeUrl/shopUrl riêng. Không gửi isPublished/publishedAt chỉ vì xuất hiện trong ví dụ này.

Backend cần giữ dữ liệu đủ rõ để frontend render theo design system:

### News Carousel Item

Mỗi item nên có trường phân loại:

```js
{
  id: String,
  type: "MUSIC" | "NEWS" | "VIDEO",
  title: String,
  date: "YYYY.MM.DD",
  description: String,
  image: String,
  videoUrl: String,
  links: {
    stream: String,
    shop: String,
    detail: String
  },
  isPublished: Boolean,
  publishedAt: String
}
```

Quy tắc:

- `MUSIC` cần `image`, `links.stream`, `links.shop`, `links.detail`.
- `NEWS` cần `links.detail`; `image` không bắt buộc.
- `VIDEO` cần `image`, `videoUrl`, `links.detail`.
- Public FE chỉ render tối đa 10 item mới/ưu tiên nhất trong dot pagination.

## 12. Accessibility & Quality Bar

- Contrast chữ/icon phải đủ đọc trên nền lime, off-white, media overlay.
- Link và button có focus state nhìn thấy.
- Video modal có nút close rõ, đóng được bằng Escape nếu có thể.
- Nội dung tiếng Việt không bị mất dấu, không bị đè lên nhau.
- Section height đồng bộ, pagination không bị đẩy bởi nội dung dài.
- Không thêm dependency UI lớn nếu CSS thủ công xử lý đủ tốt.

## 13. Khi Mở Rộng Sau Này

Nếu cần refactor lớn, ưu tiên theo thứ tự:

1. Chuẩn hóa tokens CSS trong Public FE.
2. Giữ data carousel qua service layer/API contract đã tích hợp.
3. Giữ Admin form đồng bộ schema Backend khi mở rộng.
4. Tách `global.css` (~1.950 dòng) theo vùng/section khi redesign để style mới không chồng lên style cũ.
5. Nếu cần, tạo design tokens riêng dùng chung giữa Public FE và Admin FE.

## 14. Cập nhật CMS media — 07/11/2026

Các quy tắc sau thay thế mô tả cũ tương ứng về crop/full-bleed và action của carousel:

- NEWS có ảnh: hai cột ở desktop, ảnh phía trên chữ ở mobile; `object-fit: contain`, không cắt ảnh. NEWS không ảnh vẫn có tiêu đề/tóm tắt/link bài.
- MUSIC: Stream dùng `streamUrl`, View More dùng `youtubeUrl` riêng, Shop dùng `shopUrl`. Chỉ render action có URL; hai trường sau không bắt buộc. `platform` chỉ là nhãn nơi nghe, không tự tạo link. Bìa dọc/ngang đều giữ nguyên tỷ lệ.
- VIDEO hiện hành: native MP4 phủ section với overlay NEW VIDEO/title/Play, lặp toàn bộ clip (mốc cũ bị bỏ qua). Không YouTube background/Pause/Start; reduced motion dùng poster.
- Offscreen/tab ẩn/modal dừng nền; đóng/Escape trả focus về nút mở. YouTube đầy đủ chỉ mở sau Play; không hứa autoplay có âm thanh trên mọi trình duyệt.
- Modal NEWS/VIDEO chung giữ native controls và link Watch on YouTube dự phòng. Referrer policy riêng trên iframe cung cấp origin mà không thay chính sách no-referrer của các trang newsletter.
- Giữ Raleway, lime/off-white/ink và desktop snap/mobile natural scroll. Tham khảo cách chia vùng ảnh/chữ của https://fujiikaze.com/ theo yêu cầu; không sao chép ảnh/video/font riêng của trang đó.
