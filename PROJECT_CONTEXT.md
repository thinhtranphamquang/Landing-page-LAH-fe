> Cập nhật 06/11/2026: trạng thái mới nhất nằm trong root AGENTS + handoff mục 25–28 và STORE_API.md. Các mục dưới là lịch sử thiết kế/baseline. Hiện dùng VITE_API_URL; CMS có Nháp/Xuất bản và ảnh Supabase Storage; newsletter lưu DB, có email xác nhận Resend và trang xác nhận/hủy đăng ký (link local, chưa campaign). Store dùng VND + digital/physical. Checkout mới chỉ review giá server, chưa thanh toán/gửi PDF. Admin nằm ở repo riêng.

> Cập nhật 07/11/2026: root handoff mục 36 ghi bản sửa NEWS/MUSIC/VIDEO và YouTube 153; mục 37 ghi trạng thái commit/push/PR theo yêu cầu người dùng. Cả ba repo dùng `codex/fix-cms-landing-media`; cần release backend trước Admin mới. Production email đã được kiểm chứng ở handoff 32; mô tả link local trong ghi chú 06/11 phía trên là lịch sử. Music có `youtubeUrl` riêng cho View More; không suy ra MV từ `streamUrl`. VIDEO preview theo vùng xem, giữ tỷ lệ ảnh/video; xem mục 14 trong LAH_DESIGN_SYSTEM.md.

# LAH Frontend Project Context

> Redesign 07/11/2026: người dùng đã merge identity PR13/14, `release=9583bd2`. Nhánh `codex/landing-redesign` phát triển từ release này; người dùng duyệt prototype giữ Raleway/lime/ảnh và logo LAH. Xem cập nhật đầu LAH_DESIGN_SYSTEM.md và docs/LANDING_REDESIGN_2026-11-07.md. CMS/media ba repo đã lên Production ở root handoff38; yêu cầu merge cũ phía trên đã hoàn thành. Đợt redesign chỉ thay Public FE, không đổi Admin/BE hoặc payment.

File này dùng để nạp lại context khi mở một hộp thoại Codex mới cho dự án LAH. Khi bắt đầu chat mới, yêu cầu Codex đọc file này trước khi sửa code.

## 1. Tổng Quan Dự Án

- Dự án LAH gồm 3 phần chính và user sẽ trực tiếp đảm nhận cả 3:
  - Public FE repo: landing page/store public.
  - Admin FE repo: admin panel riêng.
  - Backend repo: API/auth/database/payment/upload.
- Repo hiện tại là Public FE React/Vite cho website nghệ sĩ LAH.
- Public frontend, Store UI, Product page, Checkout UI và Admin UI từng được code trong repo này trước khi định hướng tách riêng admin/backend.
- Khi bắt đầu task mới, cần xác định rõ đang làm ở repo nào trước khi sửa:
  - Public FE: `Landing-page-LAH-fe`
  - Backend Node.js: `Landing-page-LAH-be`
  - Admin FE: `Landing-page-LAH-admin`
- File này là context chung cho hệ sinh thái LAH, nhưng các quy tắc frontend public vẫn ưu tiên cho repo FE hiện tại.
- Source repositories:
  - Public FE: [thinhtranphamquang/Landing-page-LAH-fe.git](https://github.com/thinhtranphamquang/Landing-page-LAH-fe.git)
  - Backend Node.js: [thinhtranphamquang/Landing-page-LAH-be.git](https://github.com/thinhtranphamquang/Landing-page-LAH-be.git)
  - Admin FE: [thinhtranphamquang/Landing-page-LAH-admin.git](https://github.com/thinhtranphamquang/Landing-page-LAH-admin.git)
- Frontend hiện dùng React với JSX, Vite, CSS global trong `src/styles/global.css`.
- Không thêm Ant Design/MUI/Tailwind nếu không cần; ưu tiên giữ convention hiện tại là CSS thủ công.
- Các file chính:
  - `src/App.jsx`: manual path-based routing.
  - `src/pages/`: các page cấp cao.
  - `src/components/`: elements, layout, sections.
  - `src/utils/`: static data, helpers.
  - `src/services/api/`: API service mock/boilerplate.

## 2. Tech Stack & Build

- Runtime/build: React + Vite.
- Lệnh kiểm tra chính: `npm run build`.
- Package hiện tại tối giản; tránh thêm dependency nếu không thật sự cần.
- Nếu task chạm vào Admin FE hoặc Backend repo riêng, đọc context/README/package scripts trong repo đó và chạy lệnh kiểm tra tương ứng nếu có.
- Nếu cần gọi backend, dùng biến môi trường:

```env
VITE_API_BASE_URL=https://api.lahofficial.com
```

## 3. Routing Hiện Tại

Routing đang xử lý thủ công trong `src/App.jsx`, chưa dùng `react-router-dom`.

- `/` -> `Home`
- `/store` -> `StorePage`
- `/store/product/:id` -> `ProductPage`
- `/store/checkout` -> `CheckoutPage`
- `/admin/login` -> `AdminLoginPage`
- `/admin` và `/admin/*` -> `AdminPanelPage`

Nếu sau này tách Admin thành repo riêng, public FE repo không cần giữ route `/admin`.

## 4. Public Landing Page Rules

Landing page lấy cảm hứng từ fujiikaze.com, phong cách tối giản, hình ảnh/video chiếm vai trò chính.

Navigation public đã được rút gọn còn:

- NEWS
- MUSIC
- VIDEO
- NEWSLETTER
- STORE

Các section chính đang có:

- Intro: ảnh nghệ sĩ full section.
- NEWS: danh sách tin tức.
- MUSIC: item ngang, auto-slide, loop, edge navigation trái/phải.
- VIDEO: full-screen background teaser video, centered overlay, Play button mở modal.
- NEWSLETTER: form đăng ký.
- STORE: section CTA với 2 button MUSIC/MERCH.

Quy tắc UI public:

- Header/sidebar navigation overlay trên nội dung.
- Social sidebar nằm bên phải.
- Text/menu đổi màu theo section bằng theme class.
- Section height đồng bộ theo `--home-section-height`.
- Minimalist, nhiều whitespace, không dùng UI mặc định vô hồn.

## 5. Store & Cart Rules

Store public gồm:

- `/store`: product grid, filter MUSIC/MERCH.
- `/store/product/:id`: product detail page.
- `/store/checkout`: checkout page cho sản phẩm digital.

Store navbar:

- Brand: `LAH` và `OFFICIAL STORE` nằm dưới.
- Click brand về `/store`, không về landing page.
- Cart chỉ dùng icon, có badge số lượng item.

Cart:

- Dùng `CartContext` trong `src/context/CartContext.jsx`.
- Cart persist bằng `localStorage` key `lah-store-cart`.
- Add to cart:
  - Nếu item chưa có thì thêm mới.
  - Nếu item đã có thì tăng quantity.
- Cart Sidebar:
  - Slide từ phải sang trái.
  - Có backdrop.
  - Có quantity +/-.
  - Có remove item.
  - Có subtotal.
  - Nút Checkout chuyển tới `/store/checkout`.

Checkout:

- Layout desktop phải là 50:50.
- Cột trái: Contact form.
- Cột phải: Your Order.
- Vì sản phẩm là digital, không dùng shipping address.
- Field contact:
  - Email bắt buộc.
  - First Name.
  - Last Name.
- Sau email hợp lệ mới hiển thị payment methods.
- Payment mock methods:
  - MoMo
  - VietQR
  - Credit card
  - PayPal

## 6. Admin Panel Rules

Admin FE là project user cũng sẽ trực tiếp đảm nhận. Repo chính thức cho admin là:

```text
thinhtranphamquang/Landing-page-LAH-admin.git
```

Admin Panel đã từng được code trong repo Public FE này, nhưng định hướng đúng là tách Admin thành repo frontend riêng. Nếu task liên quan admin và repo admin có trong workspace, ưu tiên sửa trong `Landing-page-LAH-admin`. Chỉ sửa admin trong Public FE khi user yêu cầu rõ hoặc đang migrate code sang repo admin.

Admin route hiện tại nếu vẫn ở repo này:

- `/admin/login`
- `/admin`

Admin login:

- Mock JWT/session bằng `localStorage`.
- Demo credential hiện tại:

```text
admin@lah.local / lah-admin
```

Khi backend sẵn sàng, không giữ credential mock này ở production.

Admin Panel phải quản lý đủ 9 mục navigation global:

- HOME
- NEWS
- MUSIC
- VIDEO
- TOUR
- GALLERY
- PROFILE
- NEWSLETTER
- STORE

Sidebar admin gồm:

- Dashboard
- Manage Home
- Manage Music
- Manage News
- Manage Video
- Manage Store
- Manage Tour
- Manage Gallery
- Manage Profile
- Manage Newsletter

Admin CRUD chi tiết đã tập trung cho:

- MUSIC
- NEWS
- VIDEO
- STORE
- TOUR

Các module còn lại có form/table cơ bản để giữ đồng bộ dữ liệu.

## 7. Backend Project Rules

Backend là project user cũng sẽ trực tiếp đảm nhận. Repo chính thức cho backend là:

```text
thinhtranphamquang/Landing-page-LAH-be.git
```

Backend chịu trách nhiệm:

- API cho Public FE và Admin FE.
- Auth/session/JWT thật cho admin.
- Database schema và migration.
- Payment flow thật hoặc mock server-side.
- Upload/media handling.
- Newsletter subscription storage.

Quy tắc khi làm backend:

- Không hardcode secret; dùng `.env` và không commit secret thật.
- Giữ contract API ổn định cho Public FE và Admin FE.
- Khi thay đổi response shape, cập nhật service layer/frontend tương ứng.
- Auth, payment, upload và database write phải nằm ở backend; frontend chỉ gọi API.
- Nếu repo backend có README, PROJECT_CONTEXT hoặc scripts riêng, đọc trước khi sửa.
- Chọn database/dependency theo convention thực tế của backend repo, không tự thêm stack lớn nếu chưa cần.

## 8. Data Schema Rules

NEWS:

```js
{
  id: String,
  title: String,
  date: "YYYY.MM.DD",
  content: TextOrHTML,
  category: String
}
```

MUSIC:

```js
{
  id: String,
  title: String,
  category: "ALBUM" | "SINGLE & EP" | "COMPILATION" | "MOVIE" | "OTHER",
  format: String,
  coverImage: String,
  releaseDate: "YYYY.MM.DD",
  links: {
    stream: String,
    shop: String
  }
}
```

VIDEO:

```js
{
  id: String,
  title: String,
  videoUrl: String,
  isNewVideo: Boolean
}
```

STORE:

```js
{
  id: String,
  title: String,
  category: "MUSIC" | "MERCH",
  price: Number,
  image: String,
  description: Text
}
```

TOUR:

```js
{
  id: String,
  title: String,
  date: "YYYY.MM.DD",
  venue: String,
  city: String,
  ticketUrl: String,
  status: String
}
```

## 9. API Service Layer Rules

API boilerplate nằm trong:

```text
src/services/api/
```

File trung tâm:

```text
src/services/api/apiClient.js
```

Hiện tại `apiClient` là mock Axios-ready client, không import Axios thật để tránh thêm dependency. Khi backend sẵn sàng, có thể thay bằng:

```js
import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});
```

Mỗi service phải giữ interface:

```js
getAll()
getById(id)
create(payload)
update(id, payload)
delete(id)
```

Admin components không gọi `fetch` trực tiếp. Chỉ gọi qua service layer.

Khi backend sẵn sàng:

- Public FE dùng service layer để gọi public/store/news/music/video/newsletter APIs.
- Admin FE dùng service layer riêng để gọi admin CRUD/auth APIs.
- Không để frontend gọi database/payment/upload provider trực tiếp.

## 10. Deployment Architecture

Kiến trúc repo/deploy mục tiêu:

```text
Public FE repo -> Vercel
Admin FE repo  -> Vercel, project riêng
Backend repo   -> Render / Railway / Fly.io / VPS
Database       -> Supabase / Neon / MongoDB Atlas tùy backend
```

Domain đề xuất:

```text
https://lahofficial.com        -> Public FE
https://www.lahofficial.com    -> Public FE
https://admin.lahofficial.com  -> Admin FE
https://api.lahofficial.com    -> Backend API
```

Nếu dùng GoDaddy:

- Mua domain ở GoDaddy được.
- Trỏ DNS public frontend về Vercel.
- Trỏ `admin` subdomain về Vercel Admin project.
- Trỏ `api` subdomain về backend deploy platform.

## 11. Design & Coding Rules

- Giữ phong cách LAH/Fujii Kaze-inspired: minimal, nhiều khoảng trắng, typography rõ, hình ảnh/video lớn.
- Nếu user gửi screenshot có đường viền/khung/đánh dấu màu đỏ, hiểu đó là annotation để giải thích ý tưởng, không phải thành phần UI cần copy vào code.
- Không đổi navigation public nếu task không yêu cầu.
- Không phá StoreNavbar khi sửa checkout/admin.
- Không lưu secret thật ở frontend.
- Admin auth hiện tại chỉ là mock; production phải chuyển qua backend JWT/session thật.
- Date input phải convert về `YYYY.MM.DD`.
- Digital product không cần shipping address.
- Khi sửa code, luôn chạy:

```bash
npm run build
```

Nếu task sửa Backend hoặc Admin FE repo riêng, chạy lệnh test/build/lint phù hợp trong repo đó nếu có.

## 12. Git Context

- Remote cũ từng là `https://github.com/2709TBB/Landing-page-LAH-fe.git`, GitHub báo repo đã move sang `https://github.com/thinhtranphamquang/Landing-page-LAH-fe.git`.
- Branch gần nhất đã push: `codex/cart-checkout-flow`.
- Commit gần nhất đã push cho cart/checkout: `aaf38e6 Build cart and checkout flow`.

## 13. Khi Mở Chat Mới

Prompt gợi ý:

```text
Hãy đọc file PROJECT_CONTEXT.md trong repo FE trước, rồi xác định task đang thuộc Public FE, Admin FE hay Backend trước khi sửa. Tiếp tục làm việc theo context/rules của hệ sinh thái LAH.
```
