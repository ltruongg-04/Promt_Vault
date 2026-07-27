export const APP_NAME = "PromptVault";

export const PRODUCT_TYPE_LABELS: Record<string, string> = {
  CHATBOT: "Chatbot AI",
  WORKFLOW: "Workflow",
  APP: "Ứng dụng",
  AI_TOOL: "Công cụ AI",
  PROMPT_PACK: "Prompt Pack",
  COURSE: "Khóa học",
  OTHER: "Khác",
};

export const ACCESS_TYPE_LABELS: Record<string, string> = {
  FREE: "Miễn phí",
  ONE_TIME_PURCHASE: "Mua một lần",
  SUBSCRIPTION: "Gói đăng ký",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Chờ xử lý",
  WAITING_PAYMENT: "Chờ thanh toán",
  PAID: "Đã thanh toán",
  CANCELLED: "Đã hủy",
  REFUNDED: "Đã hoàn tiền",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  VNPAY: "VNPay",
  BANK_TRANSFER: "Chuyển khoản",
  MOMO: "MoMo",
  FREE: "Miễn phí",
};

export const PROMPT_TYPE_LABELS: Record<string, string> = {
  TEXT_TO_IMAGE: "Text → Image",
  TEXT_TO_VIDEO: "Text → Video",
  IMAGE_TO_VIDEO: "Image → Video",
  TEXT_TO_TEXT: "Text → Text",
  OTHER: "Khác",
};

export const NAV_ITEMS = [
  { label: "Trang chủ", href: "/" },
  { label: "Sản phẩm", href: "/products" },
  { label: "Prompt miễn phí", href: "/prompts" },
  { label: "Blog", href: "/blog" },
  { label: "Giới thiệu", href: "/about" },
];

export const ADMIN_NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: "LayoutDashboard" },
  { label: "Sản phẩm", href: "/admin/products", icon: "Package" },
  { label: "Prompt", href: "/admin/prompts", icon: "MessageSquare" },
  { label: "Danh mục", href: "/admin/categories", icon: "FolderTree" },
  { label: "Đơn hàng", href: "/admin/orders", icon: "ShoppingCart" },
  { label: "Thanh toán", href: "/admin/payments", icon: "CreditCard" },
  { label: "Người dùng", href: "/admin/users", icon: "Users" },
  { label: "Bài viết", href: "/admin/articles", icon: "FileText" },
  { label: "Đánh giá", href: "/admin/reviews", icon: "Star" },
];
