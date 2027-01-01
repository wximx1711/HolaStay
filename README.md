# HolaStay

Website tìm phòng trọ tại Hòa Lạc. Mã nguồn gồm React/Vite ở `frontend/`, Spring Boot ở `backend/` và PostgreSQL do Flyway quản lý. Nhánh phát triển: `MinhHT`.

## Trạng thái

Giao diện dùng API cho tìm phòng, xem chi tiết, ảnh phòng, đăng nhập, đăng ký chủ trọ, tạo khu trọ/phòng, gửi và duyệt tin, yêu cầu xác minh thực địa, đặt lịch xem phòng, đánh giá có kiểm duyệt, dịch vụ chuyển trọ và báo cáo tin vi phạm. Chỉ tin đã duyệt và công khai hiển thị cho khách. PostgreSQL 17, Flyway và seed development đã được kiểm chứng trên máy local; ước tính chi phí do backend tính. Bản local **chưa được nghiệm thu toàn hệ thống**: browser E2E và một số chức năng quản trị/bảo mật vẫn chưa hoàn tất. Build triển khai kết hợp vẫn bị chặn trong `scripts/DEPLOYMENT_BLOCKED`.

## Chạy local trên Windows

Cần Node.js 22+, Java 21+ và PostgreSQL 17 tại `C:\Program Files\PostgreSQL\17`. Docker không bắt buộc. Database development là `holastay_dev`, database test là `holastay_test`; tài khoản ứng dụng `holastay_app` không có quyền superuser. Trên máy đã setup, `.env` local chứa mật khẩu ứng dụng, Admin bootstrap và seed; file này bị Git bỏ qua. Không chia sẻ file đó.

Trong PowerShell tại thư mục gốc:

```powershell
.\scripts\setup-local-db.ps1
```

Script setup hỏi mật khẩu quản trị qua terminal ẩn và chỉ chạy lần đầu trên PostgreSQL mới; nó tạo mật khẩu ứng dụng ngẫu nhiên trong `.env`. Để bật seed, đặt `DEV_SEED_ENABLED=true`, `DEV_SEED_PASSWORD` ít nhất 12 ký tự, `SPRING_PROFILES_ACTIVE=dev` trong `.env`. Đặt `ADMIN_BOOTSTRAP_EMAIL` và mật khẩu Admin ít nhất 16 ký tự cho lần chạy đầu. Seed tạo 4 Chủ trọ minh họa, 4 khu trọ, 24 phòng và 24 bản ghi ảnh phòng; chạy lại không nhân đôi dữ liệu. Ảnh trong `database/dev-assets/` là ảnh tạo riêng cho demo, không phải ảnh phòng thật và không được đưa vào frontend hay artifact triển khai. Tài khoản Chủ trọ dùng tên `landlord1` đến `landlord4` với tên miền trong `DEV_LANDLORD_DOMAIN` (mặc định `holastay.example.invalid`), cùng mật khẩu local trong `DEV_SEED_PASSWORD`. Admin dùng email/mật khẩu local trong `.env`. Không commit `.env`.

Chủ trọ tải ít nhất một ảnh phòng trước khi gửi duyệt. Ảnh tối đa 5 MB, định dạng JPEG, PNG hoặc WebP; mỗi phòng tối đa 8 ảnh. Ảnh bản nháp chỉ Chủ trọ sở hữu và Admin xem được, ảnh phòng đã duyệt mới công khai.

Khách chỉ gửi đánh giá sau một lịch xem phòng đã được Chủ trọ xác nhận và thời gian xem đã qua; cần mã lịch và đúng email đã đặt. Admin duyệt nội dung trước khi hiển thị. Seed có 4 đánh giá minh họa, ghi rõ không phải trải nghiệm thật.

Trang `/moving` cho khách xem gói chuyển trọ, gửi yêu cầu và tra cứu trạng thái bằng mã đơn cùng email. Giá được backend ghi vào đơn tại lúc đặt; Admin có thể sửa gói và xử lý đơn trong dashboard. Giá seed và địa chỉ seed chỉ để minh họa, không phải báo giá hay dịch vụ thực tế. Chưa có thanh toán hoặc xác thực email.

Sau khi cấu hình, chạy cả hai server bằng một lệnh:

```powershell
.\scripts\start-local.ps1
```

Truy cập `http://localhost:5173` (API `http://localhost:8080`). Dừng bằng `.\scripts\stop-local.ps1`. Log local nằm trong `scratch/`. Nếu cần chạy riêng backend:

```powershell
.\scripts\load-env.ps1
cd backend
.\mvnw.cmd spring-boot:run
```

Flyway tự chạy migration khi backend khởi động. Mở terminal thứ hai tại thư mục gốc:

```powershell
cd frontend
npm ci
npm run dev
```

Đăng ký tài khoản chủ trọ bằng giao diện hoặc dùng tài khoản seed. Nếu PostgreSQL chưa chạy, backend sẽ không khởi động. Seed là dữ liệu giả lập, không phải phòng thật.

Người đã đăng nhập có thể đổi mật khẩu và tên hiển thị tại `/account`. Admin quản lý trạng thái tài khoản Chủ trọ trong `/admin`. Khóa tài khoản thu hồi phiên và tạm ẩn phòng, ảnh và báo giá của Chủ trọ khỏi API công khai. Đăng ký yêu cầu xác thực email bằng OTP; quên mật khẩu gửi mã reset qua SMTP. Dùng Mailpit tại `http://127.0.0.1:8025` với các biến `MAIL_*` trong `.env` để kiểm thử local. Google Login chưa hoạt động.

AI Assistant dùng API Gemini ở backend. Khóa chỉ đặt trong `.env` bị Git bỏ qua: `AI_PROVIDER=gemini`, `AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta`, `AI_MODEL=gemini-3.6-flash`, `AI_API_KEY=...`. Mặc định `AI_ENABLED=false`. Chỉ đổi thành `true` sau khi xác nhận project Gemini đang ở free tier trong Google AI Studio; model có free tier nhưng project paid tier có thể bị tính phí. Khởi động lại backend sau khi đổi. Widget hiển thị chính xác trạng thái chưa khả dụng khi tắt AI. Không đặt khóa trong biến `VITE_*`. Google hiện liệt kê Hydrogen và 3.7 Flash là các model free-tier mới hơn, nhưng chúng trả 503/timeout trong lần thử local; 3.6 Flash đã trả lời thành công.

## Kiểm tra mã nguồn

```powershell
cd frontend
npm run format:check
npm run typecheck
npm run lint
npm run build
npm run test:e2e # requires local frontend, backend and seeded PostgreSQL
```

```powershell
cd backend
.\mvnw.cmd verify
```

Kiểm thử PostgreSQL trên database test riêng: chạy `.\scripts\create-test-db.ps1` một lần, sau đó trong cùng PowerShell:

```powershell
.\scripts\load-env.ps1
$env:TEST_DATABASE_URL='jdbc:postgresql://localhost:5432/holastay_test'
$env:SPRING_PROFILES_ACTIVE='test'
cd backend
.\mvnw.cmd verify
```

`npm run format` và `mvnw.cmd spotless:apply` tự format. Xem [tiến độ](docs/PROGRESS.md), [kiểm thử](docs/TESTING.md) và [kiến trúc](docs/ARCHITECTURE.md) để biết giới hạn còn lại. Không dùng dữ liệu cá nhân hoặc tài liệu nội bộ làm seed.

## Đăng nhập và khôi phục mật khẩu

Gmail cần OTP để đăng ký và khôi phục. Tên đăng nhập thường hoặc email khác không nhận thư. Đổi mật khẩu tại /account cần mật khẩu hiện tại.

Local dùng Mailpit tại http://127.0.0.1:8025. Để gửi thật, thay các biến tương ứng trong .env, mỗi biến một lần, rồi khởi động lại backend. Dùng [mật khẩu ứng dụng Google](https://support.google.com/accounts/answer/185833). Không chạy kịch bản Mailpit khi dùng SMTP thật.

~~~dotenv
MAIL_ENABLED=true
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SMTP_AUTH=true
MAIL_STARTTLS=true
MAIL_USERNAME=<Gmail gửi thư>
MAIL_FROM=<cùng Gmail gửi thư>
MAIL_PASSWORD=<mật khẩu ứng dụng>
~~~
