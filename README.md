# Lee Anh Huy — Public website

React/Vite public landing, Store, cart, checkout quote và newsletter confirmation/unsubscribe. Admin và backend là hai repo riêng.

## Bắt đầu phiên làm việc

1. [AGENTS.md](AGENTS.md): quy tắc thao tác.
2. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): source và hành vi Public FE.
3. [Bàn giao liên repo](docs/PROJECT_HANDOFF.md): quyết định, Git/cloud và phần chưa hoàn tất.
4. [Thiết lập máy mới](docs/NEW_DEVICE_SETUP.md): clone, env, local/test và giới hạn QA.
5. [Design system](LAH_DESIGN_SYSTEM.md), [Store API](STORE_API.md), [deployment](DEPLOYMENT.md).

## Chạy nhanh

```sh
npm ci
# Tạo .env.local từ .env.example nếu chưa có; VITE_API_URL phải gồm /api.
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
npm run build
```

FE chưa có npm test script; lệnh chạy các test Node đã track có trong hướng dẫn máy mới. Chỉ đổi tài liệu không cần chạy lại build/app suites.

## Hiện trạng

- Landing Raleway/lime (baseline; redesign mở từ 27/11, xem AGENTS), Hero gọn, NEWS/MUSIC CMS Published, VIDEO native MP4 muted lặp toàn clip; Play mở YouTube đầy đủ. Không sample fallback hoặc YouTube background.
- Newsletter dùng backend/Resend. Store chỉ bán sản phẩm số (VND); checkout SePay/VietQR, PDF giao qua email sau khi BE xác nhận tiền (Production chạy SePay từ 25/11).
- Vercel Production Branch `release`, domain `www.leeanhhuy.com`; API `https://api.leeanhhuy.com/api`. Main chỉ Preview. Không secret backend trong Vite.
- Hiện trạng Production và việc đang mở: xem [handoff](docs/PROJECT_HANDOFF.md).
