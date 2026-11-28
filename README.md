# HolaStay

Website tìm phòng trọ tại Hòa Lạc. Mã nguồn gồm React/Vite ở `frontend/`, Spring Boot ở `backend/` và PostgreSQL do Flyway quản lý. Nhánh phát triển: `MinhHT`.

## Trạng thái

Giao diện hiện dùng API cho tìm phòng, xem chi tiết, đăng nhập, đăng ký chủ trọ, tạo khu trọ/phòng, gửi và duyệt tin. Chỉ tin đã duyệt và công khai mới hiển thị cho khách. Bản local **chưa được nghiệm thu**: chưa có PostgreSQL trong môi trường phát triển hiện tại; ảnh, phụ phí, xác minh thực địa, đánh giá, đặt lịch và chuyển trọ chưa hoàn thiện. Build triển khai kết hợp bị chặn trong `scripts/DEPLOYMENT_BLOCKED` cho tới khi các luồng này được kiểm thử. Không triển khai bản này cho người dùng thật.

## Chạy local trên Windows

Cần Node.js 22+, Java 21+ và PostgreSQL. Có thể tải PostgreSQL từ [trang Windows chính thức](https://www.postgresql.org/download/windows/); Docker không bắt buộc. Tạo database development riêng tên `holastay` và một tài khoản PostgreSQL có quyền trên database đó. Không dùng database production.

Trong PowerShell tại thư mục gốc:

```powershell
Copy-Item .env.example .env
```

Điền `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` trong `.env`. Lần khởi động đầu, đặt `ADMIN_BOOTSTRAP_EMAIL` và mật khẩu Admin tự chọn dài ít nhất 16 ký tự. Không commit `.env`. Mở terminal backend:

```powershell
.\scripts\load-env.ps1
cd backend
.\mvnw.cmd spring-boot:run
```

Flyway tự chạy migration khi backend khởi động. Khi Admin đã được tạo, xóa hai giá trị bootstrap trong `.env` trước lần chạy tiếp theo. Mở terminal thứ hai tại thư mục gốc:

```powershell
cd frontend
npm ci
npm run dev
```

Truy cập `http://localhost:5173`. API chạy tại `http://localhost:8080`. Đăng ký tài khoản chủ trọ bằng giao diện; đăng nhập Admin bằng thông tin đã tự đặt. Dừng mỗi server bằng `Ctrl+C` tại terminal của nó. Nếu PostgreSQL chưa chạy, backend sẽ không khởi động và frontend sẽ báo lỗi khi tải dữ liệu.

## Kiểm tra mã nguồn

```powershell
cd frontend
npm run format:check
npm run typecheck
npm run lint
npm run build
```

```powershell
cd backend
.\mvnw.cmd verify
```

`npm run format` và `mvnw.cmd spotless:apply` tự format. Xem [tiến độ](docs/PROGRESS.md), [kiểm thử](docs/TESTING.md) và [kiến trúc](docs/ARCHITECTURE.md) để biết giới hạn còn lại. Không dùng dữ liệu cá nhân hoặc tài liệu nội bộ làm seed.
