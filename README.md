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

- Landing Raleway/lime, Hero gọn, NEWS/MUSIC CMS Published, VIDEO native muted loop theo mốc Admin; Play mở YouTube đầy đủ. Không sample fallback hoặc YouTube background.
- Newsletter dùng backend/Resend; Store dùng VND, digital/physical. Checkout chỉ quote, chưa thanh toán/order/PDF delivery.
- Vercel Production Branch `release`, domain `www.leeanhhuy.com`; API `https://api.leeanhhuy.com/api`. Main chỉ Preview. Không secret backend trong Vite.
- Tính năng video đã merge và FE/BE Production được kiểm tra ngày 08/11; nghiệm thu upload video thật còn thiếu. Xem handoff để phân biệt Git, build và cloud acceptance.
