# Solution Architecture Document
## Dự án: Ban Chỉnh Đạo Digital Library

| Thông tin | Chi tiết |
| :--- | :--- |
| **Mã tài liệu** | `DOC-ARCH-SYS-001` |
| **Phiên bản** | `1.0.0` |
| **Mô hình kiến trúc** | **Modular Monolith** |
| **Căn cứ** | [`AGENTS.md`](../../AGENTS.md) Mục 6 |

---

## 1. Sơ Đồ Kiến Trúc Tổng Thể (System Architecture Diagram)

Hệ thống được thiết kế theo mô hình **Modular Monolith** nhằm cân bằng giữa tính đơn giản khi triển khai vận hành và khả năng phân tách ranh giới module rõ ràng, sẵn sàng mở rộng trong tương lai.

```mermaid
flowchart TD
    subgraph ClientLayer["Lớp Client / Người Dùng"]
        WebPortal["Next.js Web Portal\n(Public Library, Calendar, Core Complex, Reader)"]
        AdminPortal["Next.js Admin Console\n(Editor, Reviewer, System Admin)"]
    end

    subgraph GatewayLayer["Lớp Bảo Mật & Định Tuyến"]
        ReverseProxy["Nginx / Traefik Reverse Proxy\n(HTTPS, Rate Limiting, Compression)"]
    end

    subgraph BackendApp["Lớp Ứng Dụng Backend (NestJS Modular Monolith)"]
        direction TB
        AuthMod["Auth & Scoped RBAC Module"]
        OrgMod["Organization & Sacred Complex Module"]
        LibMod["Digital Library Core Module"]
        CalMod["Religious Calendar Module"]
        DocMod["Document Composer Module"]
        SearchMod["Full-Text Search Module"]
        AuditMod["Audit Logging Module"]
    end

    subgraph AsyncWorker["Lớp Xử Lý Tác Vụ Nền (Background Workers)"]
        BullMQWorker["BullMQ Worker (Node.js)\n- OCR Text Extraction (Tesseract/Paddle)\n- PDF Watermark & Generation\n- Geocoding coordinates\n- Audit log aggregation"]
    end

    subgraph DataStorage["Lớp Dữ Liệu & Lưu Trữ"]
        PostgreSQL[("PostgreSQL 16\n(Quan hệ + FTS)")]
        PostGIS[("PostGIS Extension\n(Bản đồ, Không gian GIS)")]
        RedisDB[("Redis Cache & BullMQ Queue")]
        S3Storage[("S3-Compatible Storage (MinIO)\n(Immutable Scanned PDFs & Images)")]
    end

    WebPortal --> ReverseProxy
    AdminPortal --> ReverseProxy
    ReverseProxy --> BackendApp

    BackendApp --> PostgreSQL
    BackendApp --> PostGIS
    BackendApp --> RedisDB
    BackendApp --> S3Storage

    BackendApp -. Enqueue job .-> RedisDB
    RedisDB -. Consume job .-> BullMQWorker
    BullMQWorker --> PostgreSQL
    BullMQWorker --> S3Storage
```

---

## 2. Kiến Trúc Chi Tiết Từng Lớp

### 2.1. Lớp Frontend (Web & Admin Portal)
- **Công nghệ:** Next.js 14 (App Router), TypeScript, Tailwind CSS (hỗ trợ chế độ Sáng/Tối Warm Heritage).
- **Thư viện giao diện:** Radix UI / Shadcn UI & Lucide Icons (ưu tiên ngữ nghĩa semantic, độ tương phản cao, hỗ trợ a11y theo quy chuẩn `impeccable`).
- **Thư viện Bản đồ & Chỉ đường:** MapLibre GL JS hoặc liên kết chỉ đường công khai (chỉ áp dụng cho Cụm Tổ Đình Bến Tre và các điểm công khai; không phô bày bản đồ GIS toàn mạng lưới Thánh Thất vì lý do bảo mật).
- **Bộ đọc tài liệu (`SplitLibraryReader`):**
  * *Chế độ Kinh Sách (`/library`):* Xem song song (Split-view: Bản văn số hóa + Bản scan PDF đối chiếu), hỗ trợ đánh dấu thỉnh chuông (`BellMalletIcon`) và trích xuất kinh văn khi bật Toàn màn hình (Focus Mode).
  * *Chế độ Tài Liệu dài (`/tai-lieu`):* Tự động ẩn khung scan đối chiếu (`hideScanComparison`), thay bằng nút **"Xem PDF"** mở tệp gốc từ `apps/web/public/scans/`, kết hợp **Chế độ Lật từng trang (E-book)** ↔ **Cuộn dọc** và **Mục lục dính (Sticky TOC)**.
  * *Tiện ích chung:* Điều chỉnh 4 cỡ chữ, hỗ trợ bảng biểu Markdown, hình minh họa, và điều hướng phím mũi tên.

### 2.2. Lớp Backend (NestJS Modular Monolith)
Backend chia thành các module nghiệp vụ độc lập, giao tiếp thông qua Service Interface hoặc Event Bus nội bộ:
* `auth`: Đăng ký, đăng nhập JWT/Session, mã hóa mật khẩu bằng Argon2/Bcrypt.
* `access-control`: Scoped RBAC Guard (kiểm tra vai trò và phạm vi `unit_id` trên từng endpoint).
* `organization`: Quản lý hồ sơ tổ chức và cây đơn vị trực thuộc.
* `worship-sites`: Quản lý giới thiệu chi tiết Cụm Tổ Đình Bến Tre (Tòa Thánh, Điện Thờ Phật Mẫu, Nhà Tu Trung Thừa, Thượng Thừa: Lịch sử, Xây dựng, Đường đi đến) và phân tầng hiển thị thu gọn/nội bộ cho các cơ sở thờ tự khác.
* `library`: Quản lý tác phẩm, ấn bản, file scan, mục lục, nội dung và workflow xuất bản.
* `calendar`: Thuật toán âm lịch Việt Nam, định nghĩa ngày lễ, lần diễn ra sự kiện.
* `document-composer`: Mẫu văn bản, kiểm tra trường dữ liệu, tạo file Word/PDF.
* `audit`: Tự động ghi lại hành động của người dùng (Who, When, What, Old Value, New Value, IP).

### 2.3. Lớp Dữ Liệu & Lưu Trữ
- **PostgreSQL 16 + PostGIS:** Lưu trữ toàn bộ dữ liệu quan hệ, dữ liệu không gian tọa độ các cơ sở (`ST_Point`), và Full-Text Search tiếng Việt (`tsvector`).
- **MinIO / S3-compatible Object Storage:**
  * File gốc bất biến (bản scan PDF/JPG chất lượng cao).
  * File sinh ra (PDF tối ưu dung lượng, file DOCX tạo ra từ Composer).
- **Redis:** Lưu Cache phiên đăng nhập, Rate Limiting và hàng đợi tác vụ nặng cho BullMQ.

