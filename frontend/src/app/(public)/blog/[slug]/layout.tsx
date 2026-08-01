import type { Metadata } from "next";
import { getMediaUrl } from "@/lib/media";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

interface ArticleMeta {
  title: string;
  summary?: string;
  thumbnailUrl?: string;
  authorName?: string;
}

async function fetchArticleMeta(slug: string): Promise<ArticleMeta | null> {
  try {
    const res = await fetch(`${API_BASE}/public/articles/${slug}`, {
      next: { revalidate: 300 },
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
  const article = await fetchArticleMeta(slug);

  if (!article) {
    return {
      title: "Bài viết không tìm thấy",
    };
  }

  const description = article.summary || `${article.title} — Blog PromptVault`;
  const ogImage = article.thumbnailUrl
    ? getMediaUrl(article.thumbnailUrl)
    : undefined;

  return {
    title: article.title,
    description,
    openGraph: {
      title: `${article.title} | Blog PromptVault`,
      description,
      type: "article",
      locale: "vi_VN",
      siteName: "PromptVault",
      ...(ogImage && {
        images: [{ url: ogImage, width: 1200, height: 630, alt: article.title }],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      ...(ogImage && { images: [ogImage] }),
    },
  };
}

export default function BlogSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
