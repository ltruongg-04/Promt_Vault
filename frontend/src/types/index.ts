// ==========================================
// Product Types
// ==========================================

export type ProductType =
  | "CHATBOT"
  | "WORKFLOW"
  | "APP"
  | "AI_TOOL"
  | "PROMPT_PACK"
  | "COURSE"
  | "OTHER";

export type AccessType = "FREE" | "ONE_TIME_PURCHASE" | "SUBSCRIPTION";

export type ProductStatus =
  | "DRAFT"
  | "PENDING"
  | "PUBLISHED"
  | "HIDDEN"
  | "ARCHIVED";

export interface Product {
  id: number;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  createdBy: number;
  createdByUsername?: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  productType: ProductType;
  accessType: AccessType;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  thumbnailUrl: string | null;
  demoVideoUrl: string | null;
  version: string | null;
  status: ProductStatus;
  viewCount: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
  tags?: Tag[];
  media?: ProductMedia[];
  resources?: ProductResource[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductMedia {
  id: number;
  mediaType: "IMAGE" | "VIDEO" | "DOCUMENT" | "DOWNLOAD_FILE";
  mediaUrl: string;
  displayOrder: number;
}

export interface ProductResource {
  id: number;
  resourceName: string;
  resourceType:
    | "CHATBOT_LINK"
    | "WORKFLOW_FILE"
    | "DOCUMENT"
    | "VIDEO_GUIDE"
    | "SOURCE_FILE"
    | "OTHER";
  resourceUrl: string;
  isDownloadable: boolean;
}

// ==========================================
// Prompt Types
// ==========================================

export type PromptType =
  | "TEXT_TO_IMAGE"
  | "TEXT_TO_VIDEO"
  | "IMAGE_TO_VIDEO"
  | "TEXT_TO_TEXT"
  | "OTHER";

export interface Prompt {
  id: number;
  categoryId: number;
  categoryName?: string;
  title: string;
  slug: string;
  description: string;
  promptContent: string;
  negativePrompt: string | null;
  toolName: string | null;
  promptType: PromptType;
  thumbnailUrl: string | null;
  viewCount: number;
  copyCount: number;
  tags?: Tag[];
  createdAt: string;
}

// ==========================================
// Category & Tag Types
// ==========================================

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
  status: "ACTIVE" | "INACTIVE";
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

// ==========================================
// Order Types
// ==========================================

export type OrderStatus =
  | "PENDING"
  | "WAITING_PAYMENT"
  | "PAID"
  | "CANCELLED"
  | "REFUNDED";

export interface Order {
  id: number;
  orderCode: string;
  userId: number;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

// ==========================================
// Review Types
// ==========================================

export interface Review {
  id: number;
  userId: number;
  username: string;
  avatarUrl: string | null;
  productId: number;
  rating: number;
  comment: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

// ==========================================
// Article Types
// ==========================================

export interface Article {
  id: number;
  authorId: number;
  authorName?: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  thumbnailUrl: string | null;
  status: "DRAFT" | "PUBLISHED" | "HIDDEN";
  viewCount: number;
  publishedAt: string | null;
  createdAt: string;
}

// ==========================================
// Common Types
// ==========================================

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  validationErrors?: Record<string, string>;
}
