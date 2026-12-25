# Lịch trực fanpage

Xếp lịch trực theo tháng cho cộng tác viên. Lịch lưu trên Neon qua `api/state.js`.

## Cài đặt trên Vercel
1. **Storage → Create Database → Neon** (gói miễn phí, khu vực Singapore), nối với dự án. Vercel tự thêm `DATABASE_URL`.
2. **Settings → Environment Variables**: thêm `APP_PASSWORD`, mật khẩu để mở lịch. Nên dài và khó đoán.
3. **Deployments → Redeploy**.

## Đăng nhập từ UEH Admin Hub
Lịch trực chỉ dành cho Admin. Admin mở trong Hub là vào luôn, không cần mật khẩu.

Sau khi đã mở từ Hub thành công, thêm biến `HUB_ONLY` = `1` rồi Redeploy để tắt mật khẩu chung; khi đó không cần `APP_PASSWORD` nữa. Hai biến không bắt buộc: `HUB_URL` (mặc định `https://admin-hub-sync.vercel.app`) và `HUB_APP` (mặc định `lich-truc`).

## Khi chưa cài đặt xong
Khi thiếu một trong hai biến trên, ứng dụng vẫn chạy nhưng chỉ lưu trong trình duyệt.
