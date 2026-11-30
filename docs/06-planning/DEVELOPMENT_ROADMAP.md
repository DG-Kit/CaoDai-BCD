# Development Roadmap & MVP Phasing Strategy
## Dự án: Ban Chỉnh Đạo Digital Library

| Thông tin | Chi tiết |
| :--- | :--- |
| **Mã tài liệu** | `DOC-PLAN-ROADMAP-001` |
| **Phiên bản** | `1.0.0` |
| **Chiến lược tiếp cận** | **Vertical Slices (Hoàn thành & kiểm thử từng phân hệ trước khi chuyển bước)** |

---

## 🚀 1. Lộ Trình Triển Khai 5 Giai Đoạn (Phased Roadmap)

```mermaid
gantt
    title Lộ Trình Phát Triển Cao Đài Digital Library
    dateFormat  YYYY-MM
    section Giai đoạn 0
    Phase 0 - Project Foundation & Scaffolding     :done, p0, 2026-11, 3w
    section Giai đoạn 1 (Ưu Tiên Số 1)
    Phase 1 - Religious Calendar & Fasting Portal  :done, p1, after p0, 4w
    section Giai đoạn 2
    Phase 2 - Tổ Đình Bến Tre & Thánh Sở thu gọn :done, p2, after p1, 4w
    section Giai đoạn 3
    Phase 3 - Core Digital Library & Reader       :active, p3, after p2, 5w
    section Giai đoạn 4
    Phase 4 - Document Composer (Sớ văn, Mẫu in)  :p4, after p3, 4w
    section Giai đoạn 5
    Phase 5 - Research Hub, Glossary & History    :p5, after p4, 5w
```

---

## 📌 2. Chi Tiết Từng Giai Đoạn

### 🟢 Phase 0: Project Foundation (Thiết Lập Nền Tảng)
* **Mục tiêu:** Dựng khung dự án chuẩn mực, cấu hình CI/CD, cơ sở dữ liệu và bảo mật nền tảng.
* **Các thành phần thực hiện:**
  - Khởi tạo monorepo/modular repo với Next.js (Frontend) và NestJS (Backend).
  - Cấu hình PostgreSQL 16 + PostGIS qua Docker Compose.
  - Thiết lập Prisma ORM, migrations nền tảng (`users`, `roles`, `permissions`, `audit_logs`).
  - Triển khai cơ chế xác thực JWT + Scoped RBAC Guard.
  - Tích hợp MinIO Object Storage cho lưu trữ tệp tin.
* **Tiêu chí nghiệm thu (Acceptance Criteria):**
  - Chạy `docker compose up` khởi động đầy đủ Postgres, Redis, MinIO, API và Web thành công.
  - Đăng ký, đăng nhập tài khoản, phân quyền Scoped RBAC hoạt động và có kiểm thử tự động (Unit Test / Integration Test).

---

### 🟡 Phase 1: Religious Calendar & Fasting Management (Phân Hệ Lịch Đạo & Ngày Chay - Ưu Tiên Số 1)
* **Mục tiêu:** Cung cấp công cụ tra cứu lịch Âm – Dương, ngày sóc vọng, các ngày đại lễ vía lớn của Đạo Cao Đài, tùy chọn hiển thị ngày ăn chay (Lục trai, Thập trai, Thiên ngươn) và Can Chi, Giờ Hoàng Đạo.
* **Các tính năng:**
  - **Thuật toán thiên văn:** Tính toán Âm - Dương chuẩn GMT+7 (Hồ Ngọc Đức), Can Chi Ngày/Tháng/Năm, 6 Giờ Hoàng Đạo mỗi ngày.
  - **Quy tắc Trai kỳ:** Tự động tính bù ngày chay khi gặp tháng thiếu (29 ngày).
  - **Backend API:** Endpoint lấy dữ liệu tháng, ngày, danh sách ngày lễ vía.
  - **Giao diện Web Portal:** Bảng lịch tháng di sản êm mắt, bộ lọc bật/tắt ngày chay, Can Chi, Giờ Hoàng Đạo, thẻ chi tiết ngày được chọn.
* **Tiêu chí nghiệm thu:**
  - Chuyển đổi Âm - Dương chuẩn 100%, đánh dấu ngày chay chính xác, hiển thị Can Chi và Giờ Hoàng Đạo mượt mà.

---

### 🔵 Phase 2: Tổ Đình Bến Tre & Thánh Sở Thu Gọn (Core Sacred Complex & Compact Directory)
* **Mục tiêu:** Chuyển trọng tâm sang giới thiệu chuyên sâu Cụm Tổ Đình Bến Tre (Tòa Thánh Bến Tre, Điện Thờ Phật Mẫu, Nhà Tu Trung Thừa, Nhà Tu Thượng Thừa) theo 3 trụ cột **Lịch sử – Xây dựng – Đường đi đến**, đồng thời thu gọn danh mục Thánh Thất địa phương vào một phân mục nhỏ để đảm bảo tính bảo mật.
* **Các tính năng:**
  - **Cụm công trình trung tâm (Tổ Đình Bến Tre):** Trang giới thiệu chi tiết cho 4 công trình: *Tòa Thánh Bến Tre (An Hội)*, *Điện Thờ Phật Mẫu*, *Nhà Tu Trung Thừa*, *Nhà Tu Thượng Thừa* (mỗi công trình có 3 mục chuẩn: Lịch sử, Xây dựng, Đường đi đến, kèm trạng thái xác minh nguồn).
  - **Phân mục Thánh Thất thu gọn:** Hiển thị danh mục rút gọn các Thánh Thất tiêu biểu đã xác minh (`PUBLIC_COMPACT`), không phô bày bản đồ GIS toàn mạng lưới 200+ cơ sở để bảo vệ an toàn thông tin.
  - **Quản trị & Kiểm duyệt:** Lưu trữ địa chỉ hiện hành song song địa chỉ lịch sử và kiểm soát quyền hiển thị (`PUBLIC_FEATURED`, `PUBLIC_COMPACT`, `INTERNAL_ONLY`).
* **Xem chi tiết:** [`PHASE_2_TOA_THANH_PLAN.md`](PHASE_2_TOA_THANH_PLAN.md)

---

### 🟣 Phase 3: Core Digital Library & Reader (Thư Viện Đạo & Bộ Đọc Đối Chiếu) — *Đang nghiệm thu UI*
* **Mục tiêu:** Số hóa, lưu trữ và tra cứu Kinh Cúng Tứ Thời, Quan Hôn Tang Tế, Thánh Ngôn, Thánh Giáo (tại `/library`) cùng kho Tài Liệu chuyên biệt (tại `/tai-lieu`).
* **Đã triển khai:**
  - Hoàn thiện khung CSDL Prisma, API NestJS và Bộ đọc `SplitLibraryReader` (hỗ trợ Song song Scan đối chiếu, Toàn màn hình Focus Mode, Đánh dấu thỉnh chuông, Chế độ Lật trang E-book ↔ Cuộn dọc, Sticky TOC và nút Xem PDF).
  - Nạp 3 bộ tư liệu thật nguyên văn: *Kinh Cúng Tứ Thời & Quan Hôn Tang Tế (2022)*, *Tài Liệu Lễ Nhạc Đường (47 trang)* và *Tài Liệu Nguyện Vái Lạy (60 trang)*.
* **Xem chi tiết:** [`PHASE_3_LIBRARY_PLAN.md`](PHASE_3_LIBRARY_PLAN.md)

---

### 🟠 Phase 4: Document Composer (Công Cụ Soạn Sớ Văn & Biểu Mẫu)
* **Mục tiêu:** Chuẩn hóa việc soạn thảo và in ấn các biểu mẫu nghi lễ và hành chánh.
* **Các tính năng:**
  - Quản lý phiên bản mẫu sớ văn được duyệt (Sớ cầu an, cầu siêu, chúc thánh...).
  - Form nhập liệu thông minh (tự động chuyển đổi ngày âm/dương, can chi).
  - Xem trước bản in A4 và xuất file PDF/Word (DOCX) chính xác tuyệt đối.
  - Mã hóa bảo mật thông tin cá nhân gia quyến trong tài khoản cá nhân (`MEMBER`).

---

### ⚪ Phase 5: Research, Learning & Advanced Features (Nghiên Cứu & Trí Tuệ Nhân Tạo)
* **Mục tiêu:** Mở rộng thành trung tâm nghiên cứu học Đạo chuyên sâu.
* **Các tính năng:**
  - Từ điển thuật ngữ Cao Đài, giải nghĩa từ cổ, điển tích điển cố.
  - Dòng thời gian lịch sử (Timeline) và tiểu sử chức sắc tiền bối.
  - Trợ lý AI tra cứu trích dẫn (RAG): Chỉ trả lời dựa trên kho tư liệu Ban Chỉnh Đạo đã được xác minh (`VERIFIED`), bắt buộc kèm trích dẫn số trang/ấn bản, không tự suy đoán.

