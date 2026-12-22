# Hệ thống đánh giá kết quả kiểm tra, đánh giá – Trường THPT Nguyễn Du

Ứng dụng web thống kê điểm thi học sinh (Khối 10, 11, 12) và so sánh chất lượng giữa 2 kỳ thi, thiết kế sẵn cho **GitHub + Vercel**.

## Thông tin đăng nhập
- **Tên đăng nhập:** `admin`
- **Mật khẩu:** `Nguyendu1976@`

## Cấu trúc dự án
- `index.html` — Toàn bộ giao diện & bộ xử lý Excel/thống kê/phổ điểm/xuất file (không cần bước build).
- `api/drive.js` — Vercel Serverless Function hỗ trợ đọc trực tiếp file Excel từ link thư mục Google Drive công khai.
- `vercel.json` — Cấu hình triển khai Vercel.

## Hướng dẫn triển khai lên GitHub & Vercel
1. Tạo 01 repository mới trên **GitHub** (ví dụ: `thong-ke-diem-thi-nguyen-du`).
2. Giải nén gói `.zip` này và tải toàn bộ các file (`index.html`, `vercel.json`, `README.md`, thư mục `api/`) lên repository GitHub.
3. Đăng nhập **Vercel** → chọn **Add New Project** → kết nối repository GitHub vừa tạo → nhấn **Deploy**.
4. *(Tùy chọn để tự động đọc thư mục Google Drive công khai)*:
   - Vào Google Cloud Console → bật **Google Drive API** → tạo 01 **API Key**.
   - Trên Vercel → **Settings** → **Environment Variables** → thêm biến `GOOGLE_DRIVE_API_KEY` rồi **Redeploy**.
   - Nếu không cấu hình API Key, quản trị viên vẫn có thể chọn trực tiếp 3 file Excel K10, K11, K12 từ máy tính mọi lúc.
