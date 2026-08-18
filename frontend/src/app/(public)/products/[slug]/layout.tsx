import type { Metadata, ResolvingMetadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;

  try {
    // Fetch product info from backend directly or via backend public API
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    const res = await fetch(`${backendUrl}/public/products/${slug}`, {
      next: { revalidate: 60 }, // cache for 60 seconds
    });

    if (!res.ok) {
      return {
        title: "Sản phẩm - PromptVault",
        description: "Khám phá các sản phẩm AI chất lượng cao tại PromptVault.",
      };
    }

    const product = await res.json();

    const title = `${product.name} | PromptVault`;
    const description =
      product.shortDescription ||
      `Mua sản phẩm ${product.name} chất lượng cao trên PromptVault. Hỗ trợ 1:1, bảo hành 15 ngày.`;
    const imageUrl = product.thumbnailUrl || "/og-default.png";

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `https://promptvault.vn/products/${slug}`,
        siteName: "PromptVault",
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: product.name,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
      },
    };
  } catch {
    return {
      title: "Sản phẩm - PromptVault",
      description: "Khám phá các sản phẩm AI chất lượng cao tại PromptVault.",
    };
  }
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
