import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sản phẩm AI — Workflow, Chatbot, Prompt",
  description:
    "Khám phá kho sản phẩm AI: Workflow tạo video, Chatbot thông minh, Prompt Pack chuyên nghiệp. Mua và sử dụng ngay trên PromptVault.",
  keywords: [
    "sản phẩm AI",
    "workflow AI",
    "chatbot",
    "prompt",
    "ComfyUI",
    "video AI",
    "PromptVault",
  ],
  openGraph: {
    title: "Sản phẩm AI — Workflow, Chatbot, Prompt | PromptVault",
    description:
      "Khám phá kho sản phẩm AI: Workflow tạo video, Chatbot thông minh, Prompt Pack chuyên nghiệp.",
    type: "website",
    locale: "vi_VN",
    siteName: "PromptVault",
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
