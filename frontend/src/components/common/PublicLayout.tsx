"use client";

import { useState, Suspense } from "react";
import Sidebar from "@/components/common/Sidebar";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  // Fix: sync collapsed state từ Sidebar để margin-left main content đúng
  // Trước đây: hardcode lg:ml-[240px] → khoảng trắng lớn khi sidebar thu nhỏ xuống 68px
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Fix: mobile overlay state — trigger bởi hamburger button trong Header
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* Sidebar — fixed positioning, handle cả desktop và mobile overlay */}
      <Suspense fallback={null}>
        <Sidebar
          onCollapse={setSidebarCollapsed}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />
      </Suspense>

      {/* Main content area
          Fix: margin-left động theo collapsed state thay vì hardcode 240px
          - Desktop collapsed: 68px  
          - Desktop expanded: 240px
          - Mobile: 0 (sidebar là overlay, không chiếm layout space)
      */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "lg:ml-[68px]" : "lg:ml-[240px]"
        }`}
      >
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
