# Tài Liệu Yêu Cầu Phần Mềm — PromptVault

## 1. Mô tả dự án
PromptVault là nền tảng chia sẻ và bán sản phẩm số AI: Chatbot, Workflow, Prompt, Công cụ AI.

## 2. Phạm vi MVP

### 2.1 Luồng chính
```
Admin đăng sản phẩm → Người dùng tìm kiếm → Xem chi tiết → Đăng nhập → Tạo đơn hàng → Thanh toán → Hệ thống cấp quyền → Truy cập sản phẩm đã mua
```

### 2.2 Vai trò người dùng

| Vai trò | Quyền |
|---------|-------|
| GUEST | Xem trang chủ, sản phẩm, prompt, blog, tìm kiếm |
| USER | + Yêu thích, mua hàng, đơn hàng, thư viện, đánh giá, profile |
| ADMIN | + Quản lý toàn bộ hệ thống |

### 2.3 Chức năng MVP

**Phía người dùng:** Trang chủ, danh sách sản phẩm, danh sách Prompt miễn phí, tìm kiếm, lọc danh mục, chi tiết sản phẩm, đăng ký/đăng nhập/đăng xuất, quên mật khẩu, yêu thích, tạo đơn hàng, thanh toán VNPay, lịch sử đơn, thư viện sản phẩm đã mua, sao chép Prompt, đánh giá.

**Phía quản trị:** Dashboard, quản lý sản phẩm/Prompt/danh mục/đơn hàng/thanh toán/người dùng/bài viết/đánh giá.

### 2.4 Chức năng KHÔNG nằm trong MVP
- Nhà sáng tạo tự đăng sản phẩm
- Affiliate / Hoa hồng / Rút tiền
- Gói Premium theo tháng
- Chatbot AI trực tiếp trên website
- Mã giảm giá phức tạp
- Đa ngôn ngữ
- Mobile app

## 3. Công nghệ

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15+, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Java 24, Spring Boot 3.5, Spring Security, JWT |
| Database | MySQL 8+, Flyway |
| Storage | Local (MVP) → Cloudflare R2 (production) |
| Payment | VNPay Sandbox |
| Email | Spring Mail |

## 4. Phân loại sản phẩm

**Product Type:** CHATBOT, WORKFLOW, APP, AI_TOOL, PROMPT_PACK, COURSE, OTHER

**Access Type:** FREE, ONE_TIME_PURCHASE, SUBSCRIPTION

**Product Status:** DRAFT, PENDING, PUBLISHED, HIDDEN, ARCHIVED
