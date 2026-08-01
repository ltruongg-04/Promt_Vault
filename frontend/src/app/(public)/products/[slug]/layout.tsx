import type { Metadata } from "next";
import { getMediaUrl } from "@/lib/media";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

interface ProductMeta {
  name: string;
  shortDescription?: string;
  description?: string;
  thumbnailUrl?: string;
  productType: string;
  price: number;
  salePrice?: number;
  categoryName?: string;
}

async function fetchProductMeta(slug: string): Promise<ProductMeta | null> {
  try {
    const res = await fetch(`${API_BASE}/public/products/${slug}`, {
      next: { revalidate: 300 }, // Revalidate every 5 minutes
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductMeta(slug);

  if (!product) {
    return {
      title: "Sản phẩm không tìm thấy",
      description: "Sản phẩm này có thể đã bị xóa hoặc không tồn tại.",
    };
  }

  const title = product.name;
  const description =
    product.shortDescription ||
    `Mua ${product.name} — sản phẩm AI chất lượng cao trên PromptVault.`;
  const ogImage = product.thumbnailUrl
    ? getMediaUrl(product.thumbnailUrl)
    : undefined;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.productType,
      product.categoryName || "AI",
      "workflow",
      "prompt",
      "PromptVault",
    ].filter(Boolean),
    openGraph: {
      title: `${product.name} | PromptVault`,
      description,
      type: "website",
      locale: "vi_VN",
      siteName: "PromptVault",
      ...(ogImage && {
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: product.name,
          },
        ],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | PromptVault`,
      description,
      ...(ogImage && { images: [ogImage] }),
    },
  };
}

export default function ProductSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
