# LAH Public FE — hướng dẫn cho phiên làm việc mới

## Đọc trước khi sửa

1. `PROJECT_CONTEXT.md` và `docs/PROJECT_HANDOFF.md`.
2. `LAH_DESIGN_SYSTEM.md`, `package.json`; `docs/NEW_DEVICE_SETUP.md` nếu đổi máy.
3. Source liên quan; Store đọc `STORE_API.md`, triển khai đọc `DEPLOYMENT.md`.

Repo này phụ trách landing/store/cart/checkout public và newsletter action pages. Admin ở `Landing-page-LAH-admin`, API/DB ở `Landing-page-LAH-be`. Nếu sửa chéo, đọc AGENTS của từng repo; không sửa UI admin cũ trong public FE. Context cần thiết đã track trong repo, không phụ thuộc chat cũ hay file root trên máy trước.

## Quy tắc

- React/Vite, manual routing `src/App.jsx`; CSS thủ công. Home dùng `landing.css` và `landing-secondary.css` sau `global.css`; giữ Store/Checkout/email layouts. Không thêm UI framework khi chưa được yêu cầu.
- **Redesign (mở từ 27/11/2026)**: phần nhìn (font, màu, layout, hero, nav, motion) chỉ đổi theo spec redesign đã được người dùng duyệt trong `docs/superpowers/specs/`. Chưa có spec duyệt thì giữ baseline `LAH_DESIGN_SYSTEM.md` (Raleway/lime/off-white/ink, logo LAH, nav NEWS/MUSIC/VIDEO/NEWSLETTER/STORE). Red marks trong screenshot là chú thích, không phải UI.
- Luôn giữ dù redesign: H1 cho trình đọc màn hình, keyboard/focus, reduced motion; video nền native MP4 muted lặp toàn clip với poster fallback và offscreen/hidden/modal guards; không YouTube iframe nền/Pause, full YouTube chỉ trong Play modal; lazy-load Store/Product/Checkout/newsletter; contract API/cart/checkout không đổi.
- CMS chỉ Published; không dùng mock/localStorage sample để che lỗi API. Music Stream/MV/Shop độc lập. Không dùng clip QA hoặc tài sản Fuji Kaze làm nội dung Production.
- Env đúng là `VITE_API_URL` có `/api`, không VITE_API_BASE_URL. Không DB/service-role/Resend secret trong Vite. Không ghi đè `.env` đã có hoặc in secret.
- Checkout (chọn SePay/VietQR, QR, poll trạng thái) đang chạy Production vì BE đã bật `CHECKOUT_ENABLED`; FE không tự bật payment, không giả đơn hàng/thanh toán và không giao PDF từ trình duyệt (chỉ email do BE gửi sau khi xác nhận tiền). Không gửi email thử/đổi CMS thật chỉ để smoke test.
- Kiểm tra Git status/HEAD/diff trước; fetch khi đối chiếu remote. Không reset/clean/stash thay đổi người dùng. Nhánh mới `claude/` (nhánh cũ trước 23/11 dùng `codex/`), stage explicit file đúng phạm vi. Production FE dùng release; không tự merge/deploy từ checklist.
- Commit theo Conventional Commits: `<type>(<scope>): <mô tả>`, type là `feat`/`fix`/`docs`/`style`/`refactor`/`test`/`chore` (scope tuỳ chọn), dòng đầu ≤ 72 ký tự, thể mệnh lệnh, kết thúc bằng dòng `Co-Authored-By` khi agent tạo commit. **Mọi nội dung đưa lên GitHub viết bằng tiếng Anh**: commit message (tiêu đề và thân), tên nhánh, tiêu đề và mô tả PR, comment review. Tài liệu trong repo (AGENTS, handoff, CHANGELOG, specs) vẫn viết tiếng Việt.

## Kiểm chứng và bàn giao

- Code: `npm run build` và Node tests liên quan. FE chưa có npm test script; lệnh quét test có trong `docs/NEW_DEVICE_SETUP.md`. UI/motion/media cần browser QA phù hợp, kiểm tra mobile, keyboard và reduced motion.
- Docs-only: kiểm tra link/path, scripts, diff và secret; không cần chạy lại app suites.
- Không đánh đồng build/fixture local với Production. Giữ rõ ngày, source SHA, test thực chạy và giới hạn.
- Cập nhật docs đã track sau công việc đáng kể. `docs/PROJECT_HANDOFF.md` và `docs/NEW_DEVICE_SETUP.md` có bản đồng nhất trong ba repo; cập nhật cùng đợt khi quyết định chung đổi. Handoff là snapshot hiện trạng: sửa/ghi đè dòng liên quan, không thêm mục "Cập nhật ngày" lên đầu; chi tiết theo đợt vào `CHANGELOG.md`. Giữ AGENTS ngắn, chi tiết ở docs.
