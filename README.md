# 🏡 HolaStay (F-Stay) — Nền Tảng Tìm Trọ Đã Xác Thực Tại Hòa Lạc

> **Trạng thái 29/11/2026:** Đang refactor từ bản demo trình duyệt sang full stack. Frontend hiện vẫn dùng dữ liệu mẫu và `localStorage`, bao gồm trang admin mô phỏng. Backend mới chỉ có lát cắt đầu tiên và chưa được kiểm thử với PostgreSQL thật. **Không triển khai bản hiện tại cho khách hàng thật.** Xem [tiến độ](docs/PROGRESS.md), [kiến trúc](docs/ARCHITECTURE.md) và [kiểm thử](docs/TESTING.md). Hướng dẫn chạy bên dưới mô tả bản demo cũ; frontend đã chuyển vào `frontend/`, nên chạy lệnh npm trong thư mục đó.

> **Slogan / Định vị sản phẩm:** *"HolaStay — Tìm trọ rõ ràng, sống ở Hòa Lạc dễ dàng."*  
> **Đề án Khởi nghiệp:** EXE101 – MKT1923, Trường Đại học FPT cơ sở Hòa Lạc (Nhóm 3).  
> **Giảng viên hướng dẫn:** Cô Đinh Hà My.

---

## 🌟 1. Giới Thiệu Dự Án & Nỗi Đau Thị Trường

HolaStay là nền tảng khám phá và quản lý phòng trọ thế hệ mới dành riêng cho sinh viên quanh **Đại học FPT cơ sở Hòa Lạc** (các xã Tân Xã, Thạch Hòa, Bình Yên, Hạ Bằng, Phú Cát). 

Dự án được xây dựng dựa trên kết quả nghiên cứu định lượng từ **141 phiếu khảo sát** và **18 cuộc phỏng vấn sâu bán cấu trúc** với sinh viên FPTU:
* **87.9%** sinh viên từng gặp sự cố khi thuê trọ.
* **51.8%** xem việc mất thời gian đi xem từng phòng là trở ngại lớn nhất.
* **45.4%** gặp tình trạng phòng thực tế khác hoàn toàn ảnh đăng trên mạng xã hội.
* **50.4%** bị phát sinh chi phí điện, nước, dịch vụ bất ngờ không báo trước.
* **92.2%** có nhu cầu trả tiền cho dịch vụ chuyển trọ có bê vác đồ nặng lên tận phòng.

HolaStay chen vào đúng điểm nghẽn này: **Không bán tin đăng đẹp hơn — Nhận lấy phần việc kiểm chứng độc lập.**

---

## 💎 2. Ba Trụ Cột Đột Phá Cốt Lõi (3 Pillars)

| Trụ cột | Mô tả giải pháp | Bằng chứng nghiên cứu & Giá trị |
| :--- | :--- | :--- |
| **01. Phòng đã xác thực tận nơi** | Đội ngũ HolaStay đến tận nơi chụp ảnh thực tế, dùng máy đo laser kiểm tra diện tích thật, dán tem công tơ điện và ghi nhận áp lực nước. | Giải quyết nỗi đau 45.4% phòng ảo. Tính năng được sinh viên chấm cao nhất (**4.18 / 5.0**). |
| **02. Một con số đã gồm tất cả (`HolaCost™`)** | Tiền phòng + Điện + Nước + Wifi + Dịch vụ + Gửi xe. Bảng tính động minh bạch cho phép kéo chỉnh lượng điện kWh dự kiến. | Xóa bỏ nỗi sợ phát sinh chi phí ẩn (50.4%). Điểm đánh giá **4.11 / 5.0**. |
| **03. Trọn gói cả lần chuyển trọ (`HolaMove™`)** | Đóng gói, xe tải nhỏ luồn lách ngõ Hòa Lạc và **khuân đồ lên tận phòng tầng cao** (tủ lạnh, bàn học, giá sách...). | **92.2%** sinh viên sẵn sàng trả tiền; mức giá phổ biến 250.000đ/chuyến. |

---

## 🚀 3. Tính Năng Sản Phẩm (Feature Matrix)

### 3.1. Dành cho Sinh viên (Khám phá & Trải nghiệm)
* **`HolaSearch`**: Thanh tìm kiếm đa trường với gợi ý chip nhanh (*Gần FPT < 1km, Có ban công, Dưới 2.2 triệu, Đã kiểm tra*).
* **`HolaCard`**: Thẻ phòng cao cấp hiển thị ảnh lướt nhanh, khoảng cách chuẩn tới cổng trường ĐH FPT, huy hiệu xác thực và tổng chi phí trọn gói ước tính.
* **Bộ Lọc Đa Chiều (`FilterDrawer`)**: Lọc theo xã (Tân Xã, Thạch Hòa, Bình Yên, Hạ Bằng, Phú Cát), thanh trượt khoảng cách (0.5 – 5km), thanh trượt ngân sách, loại phòng, sức chứa và danh mục tiện nghi.
* **Trang Chi Tiết & `HolaCost Calculator`**: Bảng tính dự toán chi phí hàng tháng trực quan với 3 kịch bản cài sẵn (*Tiết kiệm, Tiêu chuẩn, Dùng nhiều*).
* **Bản Đồ Trực Quan (`InteractiveMap`)**: Tích hợp OpenStreetMap và Leaflet với tọa độ thực tế quanh Hòa Lạc, đánh dấu đặc biệt khuôn viên trường ĐH FPT (FPTU Campus) và các ghim hiển thị giá phòng.
* **So Sánh Đối Đầu (`HolaCompare`)**: Chọn tối đa 3 phòng để đối chiếu ma trận chi tiết: giá gốc, tổng chi phí, khoảng cách, diện tích, đơn giá điện nước và bảng tick tiện nghi.
* **Kênh Liên Hệ An Toàn (`ContactModal`)**: Mô phỏng gọi điện, sao chép số hotline, gửi tin nhắn mẫu Zalo và form đặt lịch hẹn xem phòng trực tiếp có xác nhận tức thì.

### 3.2. Dành cho Chủ trọ & Quản trị viên (`HolaManage`)
* **Chuyển đổi vai trò Demo (`Demo Role Switcher`)**: Chuyển nhanh giữa **Sinh viên (Khách)**, **Chủ trọ (Landlord)** và **Ban Quản Trị (Admin)** ngay trên thanh thông báo.
* **Thống kê tổng quan (`DashboardStats`)**: Tổng số phòng, phòng còn trống, phòng đã thuê, phòng cần tái xác minh, tỷ lệ phòng đã duyệt và giá thuê bình quân.
* **Quản trị CRUD đầy đủ (`RoomTable` & `RoomFormModal`)**:
  * Thêm phòng mới với biểu mẫu đầy đủ tiện nghi, đơn giá điện nước và hình ảnh.
  * Chỉnh sửa thông tin phòng.
  * Cập nhật nhanh trạng thái: `Còn phòng (Available)` / `Hết phòng (Occupied)` / `Cần xác minh (Needs verification)`.
  * Đóng dấu xác minh thực tế tức thì (*"Xác minh hôm nay"*).
  * Ẩn / hiện tin đăng phòng.
  * Xóa phòng có hộp thoại xác nhận an toàn.
  * Khôi phục dữ liệu mẫu gốc (*Reset Demo Data*).
* **Lưu trữ dữ liệu bền vững (`LocalStorage Persistence`)**: Mọi thao tác từ trang Admin lập tức lưu vào LocalStorage và phản ánh tức thì lên Trang chủ, Khám phá phòng, Bản đồ và So sánh.

---

## 🛠️ 4. Kiến Trúc Kỹ Thuật (Architecture & Tech Stack)

```
demoweb/
├── public/                 # Static assets & icons
├── src/
│   ├── types/              # TypeScript definitions (Room, UtilityFees, FilterState, Role...)
│   ├── data/               # Mock dataset ban đầu (20+ phòng trọ thực tế tại Hòa Lạc)
│   ├── services/           # roomRepository.ts (Mô phỏng REST API với LocalStorage & Subscriber pattern)
│   ├── contexts/           # AppContext.tsx (Global state, Compare tray, Filter, Toast, Role)
│   ├── utils/              # formatters.ts, calculator.ts (Công thức tính toán HolaCost & format tiền VNĐ)
│   ├── components/
│   │   ├── common/         # HolaStayLogo, DemoBanner, Navbar, Footer, Toast
│   │   ├── rooms/          # HolaCard, HolaCostCalculator, HolaStatusBadge, ContactModal
│   │   ├── search/         # HolaSearchHero, FilterDrawer
│   │   ├── comparison/     # HolaCompareBar
│   │   ├── map/            # InteractiveMap (Leaflet + OpenStreetMap)
│   │   └── admin/          # DashboardStats, RoomTable, RoomFormModal
│   ├── pages/
│   │   ├── HomePage.tsx            # Landing page chủ lực
│   │   ├── DiscoveryPage.tsx       # Tìm kiếm & Lọc phòng đa năng
│   │   ├── RoomDetailPage.tsx      # Chi tiết phòng, Hồ sơ kiểm định & Máy tính HolaCost
│   │   ├── ComparePage.tsx         # Ma trận so sánh HolaCompare
│   │   ├── AdminPage.tsx           # Bảng quản trị HolaManage
│   │   └── MovingServicePage.tsx   # Giới thiệu dịch vụ chuyển trọ HolaMove
│   ├── App.tsx             # Định tuyến React Router & Global Layout
│   ├── main.tsx            # Entry point
│   └── index.css           # Tailwind CSS v4 & custom tokens
├── index.html              # SEO metadata, Google Fonts (Plus Jakarta Sans), Favicon SVG
├── vite.config.ts          # Vite 8 config với @tailwindcss/vite
└── tsconfig.app.json       # Strict TypeScript configuration
```

### Công Nghệ Sử Dụng:
* **Frontend Core:** React 19, TypeScript, Vite 8
* **Styling:** Tailwind CSS v4 (Sử dụng bảng màu Deep Indigo / Slate-900 phối cùng Fresh Teal / Mint)
* **Icons:** Lucide React
* **Bản Đồ:** Leaflet + OpenStreetMap
* **Routing:** React Router v7 (`react-router-dom`)
* **State & Persistence:** React Context + Centralized Repository Pattern lưu trữ `localStorage`

### Sẵn Sàng Chuyển Đổi Sang Backend Production:
Kiến trúc repository `roomRepository.ts` phân tách hoàn toàn tầng giao diện (UI) và tầng truy cập dữ liệu (Data Access). Khi kết nối với backend **Java Spring Boot REST API** và cơ sở dữ liệu **PostgreSQL**, chỉ cần thay thế các hàm trong `roomRepository.ts` bằng các `fetch()` / `axios` API calls mà không cần sửa đổi bất kỳ component UI nào.

---

## 🏃 5. Hướng Dẫn Cài Đặt & Chạy Ứng Dụng

### Yêu Cầu Môi Trường:
* Node.js: `>= 18.0.0` (Khuyên dùng v20 hoặc v22)
* Trình duyệt web hiện đại (Chrome, Edge, Firefox, Safari)

### Các Bước Thực Hiện:
1. Mở terminal tại thư mục dự án (`e:\EXE101\demoweb`).
2. Cài đặt các gói thư viện:
   ```bash
   npm install
   ```
3. Khởi chạy máy chủ phát triển (Dev server):
   ```bash
   npm run dev
   ```
   Ứng dụng sẽ chạy tại địa chỉ: **`http://127.0.0.1:5173/`** hoặc **`http://localhost:5173/`**.

4. Kiểm tra build sản phẩm (Production build):
   ```bash
   npm run build
   ```

---

## 📋 6. Lộ Trình Phát Triển (Phase 1 MVP vs Phase 2 Roadmap)

### Giai Đoạn 1: MVP Trình Diễn (Hiện Tại)
- [x] Bộ nhận diện thương hiệu HolaStay độc bản (Logo chữ H + Mái nhà + Điểm định vị).
- [x] Trang chủ trình diễn giá trị, số liệu khảo sát và kho phòng mẫu.
- [x] Hệ thống lọc phòng thông minh theo xã, khoảng cách FPT, ngân sách và tiện nghi.
- [x] Công cụ tính toán tổng chi phí thực tế hàng tháng `HolaCost™`.
- [x] Ma trận so sánh phòng đối đầu `HolaCompare™`.
- [x] Bản đồ vị trí tương tác OpenStreetMap quanh Đại học FPT.
- [x] Bảng điều khiển quản trị `HolaManage` với thao tác CRUD và đổi trạng thái phòng.
- [x] Mô phỏng kênh liên hệ Zalo an toàn và đặt lịch hẹn xem phòng.
- [x] Giới thiệu gói dịch vụ chuyển trọ có bê vác `HolaMove™`.

### Giai Đoạn 2: Mở Rộng Thị Trường & Vận Hành Thực Tế
- [ ] Tích hợp Backend Java Spring Boot & PostgreSQL với xác thực JWT.
- [ ] Cổng thanh toán đặt cọc phòng và thanh toán chuyển trọ VNPAY/MoMo.
- [ ] Ứng dụng di động (Mobile App) dành cho đội ngũ khảo sát chụp ảnh và đo laser tại hiện trường.
- [ ] Ký kết biên bản hợp tác chính thức với các chuỗi nhà trọ lớn tại Tân Xã và Thạch Hòa.
- [ ] Mở rộng vùng phủ sóng sang sinh viên Đại học Quốc Gia Hà Nội (VNU Hòa Lạc).

---

## ⚠️ 7. Giới Hạn Của Bản Trình Diễn Demo
* Dữ liệu các phòng trọ, chủ nhà và số điện thoại trên hệ thống là dữ liệu mô phỏng đại diện phục vụ mục đích thuyết trình đồ án EXE101, không phải giao dịch bất động sản thật.
* Số điện thoại trên giao diện được làm mờ các số cuối để đảm bảo an toàn thông tin cá nhân.
* Thao tác đổi trạng thái phòng và thêm phòng được lưu trong bộ nhớ cục bộ `localStorage` của trình duyệt đang mở.
