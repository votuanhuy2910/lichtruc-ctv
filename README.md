# Lịch trực fanpage

Xếp lịch trực theo tháng cho cộng tác viên. Lịch lưu trên Neon qua `api/state.js`.

## Cài đặt trên Vercel
1. **Storage → Create Database → Neon** (gói miễn phí, khu vực Singapore), nối với dự án. Vercel tự thêm `DATABASE_URL`.
2. **Settings → Environment Variables**: thêm `APP_PASSWORD`, mật khẩu để mở lịch. Nên dài và khó đoán.
3. **Deployments → Redeploy**.

Khi thiếu một trong hai biến trên, ứng dụng vẫn chạy nhưng chỉ lưu trong trình duyệt.
