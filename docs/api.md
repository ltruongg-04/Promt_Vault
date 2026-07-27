# API Documentation — PromptVault

Base URL: `http://localhost:8080/api/v1`

## Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Đăng ký tài khoản |
| POST | `/auth/login` | No | Đăng nhập |
| POST | `/auth/refresh` | Cookie | Refresh access token |
| POST | `/auth/logout` | Yes | Đăng xuất |
| POST | `/auth/forgot-password` | No | Gửi email reset password |
| POST | `/auth/reset-password` | No | Reset password với token |
| GET | `/auth/me` | Yes | Lấy thông tin user hiện tại |

## User Profile
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| PUT | `/me/profile` | Yes | Cập nhật profile |
| PUT | `/me/change-password` | Yes | Đổi mật khẩu |

## Public Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/products` | No | Danh sách sản phẩm (search, filter, sort, page) |
| GET | `/public/products/{slug}` | No | Chi tiết sản phẩm |
| GET | `/public/products/featured` | No | Sản phẩm nổi bật |
| GET | `/public/products/latest` | No | Sản phẩm mới nhất |
| GET | `/public/products/popular` | No | Sản phẩm phổ biến |

Query params: `keyword, category, productType, accessType, minPrice, maxPrice, sort, page, size`

## Public Categories
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/categories` | No | Danh sách danh mục |
| GET | `/public/categories/{slug}` | No | Chi tiết danh mục |

## Public Tags
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/tags` | No | Danh sách tags |

## Public Prompts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/prompts` | No | Danh sách Prompt |
| GET | `/public/prompts/{slug}` | No | Chi tiết Prompt |
| POST | `/public/prompts/{id}/copy` | No | Tăng copy count |

## Public Articles
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/articles` | No | Danh sách bài viết |
| GET | `/public/articles/{slug}` | No | Chi tiết bài viết |

## Public Reviews
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/products/{productId}/reviews` | No | Đánh giá của sản phẩm |

## Favorites
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/me/favorites` | Yes | Danh sách yêu thích |
| POST | `/me/favorites/{productId}` | Yes | Thêm yêu thích |
| DELETE | `/me/favorites/{productId}` | Yes | Bỏ yêu thích |

## Orders
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/orders` | Yes | Tạo đơn hàng |
| GET | `/orders` | Yes | Lịch sử đơn hàng |
| GET | `/orders/{orderCode}` | Yes | Chi tiết đơn |
| POST | `/orders/{orderCode}/cancel` | Yes | Hủy đơn |

## Payments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/payments/vnpay/create` | Yes | Tạo URL thanh toán VNPay |
| GET | `/payments/vnpay/callback` | No | VNPay redirect callback |
| GET | `/payments/vnpay/ipn` | No | VNPay IPN (server-to-server) |

## User Library
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/me/library` | Yes | Thư viện sản phẩm đã mua |
| GET | `/me/library/{productId}` | Yes | Chi tiết sản phẩm đã mua |
| GET | `/me/library/{productId}/resources` | Yes | Tài nguyên sản phẩm |

## User Reviews
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/me/products/{productId}/reviews` | Yes | Tạo đánh giá |
| PUT | `/me/reviews/{reviewId}` | Yes | Sửa đánh giá |
| DELETE | `/me/reviews/{reviewId}` | Yes | Xóa đánh giá |

## Admin — Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/products` | ADMIN | Danh sách sản phẩm |
| POST | `/admin/products` | ADMIN | Tạo sản phẩm |
| GET | `/admin/products/{id}` | ADMIN | Chi tiết sản phẩm |
| PUT | `/admin/products/{id}` | ADMIN | Cập nhật sản phẩm |
| PATCH | `/admin/products/{id}/status` | ADMIN | Đổi trạng thái |
| DELETE | `/admin/products/{id}` | ADMIN | Xóa sản phẩm |

## Admin — Categories
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/categories` | ADMIN | Danh sách danh mục |
| POST | `/admin/categories` | ADMIN | Tạo danh mục |
| PUT | `/admin/categories/{id}` | ADMIN | Cập nhật danh mục |
| DELETE | `/admin/categories/{id}` | ADMIN | Xóa danh mục |

## Admin — Tags
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/tags` | ADMIN | Danh sách tags |
| POST | `/admin/tags` | ADMIN | Tạo tag |
| DELETE | `/admin/tags/{id}` | ADMIN | Xóa tag |

## Admin — Prompts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/prompts` | ADMIN | Danh sách Prompt |
| POST | `/admin/prompts` | ADMIN | Tạo Prompt |
| PUT | `/admin/prompts/{id}` | ADMIN | Cập nhật Prompt |
| DELETE | `/admin/prompts/{id}` | ADMIN | Xóa Prompt |

## Admin — Orders
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/orders` | ADMIN | Danh sách đơn hàng |
| GET | `/admin/orders/{orderCode}` | ADMIN | Chi tiết đơn |
| PATCH | `/admin/orders/{orderCode}/status` | ADMIN | Đổi trạng thái đơn |

## Admin — Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/users` | ADMIN | Danh sách users |
| PATCH | `/admin/users/{id}/status` | ADMIN | Đổi trạng thái user |

## Admin — Articles
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/articles` | ADMIN | Danh sách bài viết |
| POST | `/admin/articles` | ADMIN | Tạo bài viết |
| PUT | `/admin/articles/{id}` | ADMIN | Cập nhật bài viết |
| DELETE | `/admin/articles/{id}` | ADMIN | Xóa bài viết |

## Admin — Reviews
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/reviews` | ADMIN | Danh sách đánh giá |
| PATCH | `/admin/reviews/{id}/status` | ADMIN | Duyệt/từ chối đánh giá |

## Admin — Upload
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/admin/upload/image` | ADMIN | Upload ảnh |
| POST | `/admin/upload/video` | ADMIN | Upload video |
| POST | `/admin/upload/file` | ADMIN | Upload file |

## Admin — Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/dashboard/summary` | ADMIN | Tổng quan (users, orders, revenue) |
| GET | `/admin/dashboard/revenue` | ADMIN | Biểu đồ doanh thu |
| GET | `/admin/dashboard/top-products` | ADMIN | Top sản phẩm bán chạy |
| GET | `/admin/dashboard/recent-orders` | ADMIN | Đơn hàng gần đây |

## Health Check
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public/health` | No | Kiểm tra API hoạt động |
