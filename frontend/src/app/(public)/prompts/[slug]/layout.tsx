import type { Metadata } from "next";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

interface PromptMeta {
  title: string;
  content?: string;
  categoryName?: string;
}

async function fetchPromptMeta(slug: string): Promise<PromptMeta | null> {
  try {
    const res = await fetch(`${API_BASE}/public/prompts/${slug}`, {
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
  const prompt = await fetchPromptMeta(slug);

  if (!prompt) {
    return {
      title: "Prompt không tìm thấy",
      description: "Prompt này có thể đã bị xóa hoặc không tồn tại.",
    };
  }

  const description = prompt.content
    ? prompt.content.substring(0, 160).replace(/\n/g, " ")
    : `Prompt ${prompt.title} — sử dụng miễn phí trên PromptVault.`;

  return {
    title: prompt.title,
    description,
    keywords: [
      prompt.title,
      prompt.categoryName || "AI",
      "prompt",
      "ChatGPT",
      "PromptVault",
    ].filter(Boolean),
    openGraph: {
      title: `${prompt.title} | PromptVault`,
      description,
      type: "article",
      locale: "vi_VN",
      siteName: "PromptVault",
    },
  };
}

export default function PromptSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
