"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import workflowService, { type WorkflowTemplate } from "@/services/workflow.service";
import {
  Video, Sparkles, Upload, ArrowRight, Zap,
  Clock, CheckCircle, Cpu, Loader2,
} from "lucide-react";

export default function WorkflowsPage() {
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [tmpl, status] = await Promise.all([
          workflowService.getTemplates(),
          workflowService.getServerStatus(),
        ]);
        setTemplates(tmpl);
        setServerOnline(status.comfyuiAvailable);
      } catch {
        // Fallback
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return (
    <PublicLayout>
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-white/[0.06]">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-950/50 via-transparent to-purple-950/30" />
          <div className="relative max-w-5xl mx-auto px-4 py-16 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              AI Video Generation
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Tạo Video Tự Động<br />
              <span className="bg-gradient-to-r from-violet-400 to-purple-400 text-transparent bg-clip-text">
                với AI Workflow
              </span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8">
              Upload ảnh sản phẩm + ảnh người mẫu → AI tự động tạo video quảng cáo chuyên nghiệp trong vài phút
            </p>

            {/* Action Buttons & Status */}
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-sm">
                {serverOnline === null ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-500" />
                ) : serverOnline ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                )}
                <span className={serverOnline ? "text-emerald-400" : serverOnline === false ? "text-red-400" : "text-slate-500"}>
                  {serverOnline ? "AI Engine Online" : serverOnline === false ? "AI Engine Offline" : "Checking..."}
                </span>
              </div>
              
              <Link href="/workflows/history">
                <Button variant="outline" className="h-8 gap-2 bg-white/5 hover:bg-white/10 text-slate-300 border-white/10 rounded-lg">
                  <Clock className="h-3.5 w-3.5" /> Lịch sử của tôi
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Templates */}
        <section className="max-w-5xl mx-auto px-4 py-12">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Cpu className="h-5 w-5 text-violet-400" />
            Workflow Templates
          </h2>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              Chưa có workflow template nào
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="group relative rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:bg-white/[0.04] transition-all duration-300 hover:border-violet-500/30"
                >
                  {/* Icon */}
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Video className="h-7 w-7 text-violet-400" />
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-2">{template.name}</h3>
                  <p className="text-sm text-slate-400 mb-4 leading-relaxed">{template.description}</p>

                  {/* Meta */}
                  <div className="flex flex-wrap gap-3 mb-5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.05] text-xs text-slate-300">
                      <Upload className="h-3 w-3" /> {template.inputs.length} inputs
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.05] text-xs text-slate-300">
                      <Clock className="h-3 w-3" /> {template.estimatedTime}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/10 text-xs text-emerald-400">
                      <CheckCircle className="h-3 w-3" /> {template.outputType}
                    </span>
                  </div>

                  <Link href={`/workflows/${template.id}`}>
                    <Button className="w-full gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-xl h-11 font-medium shadow-lg shadow-violet-500/20">
                      <Zap className="h-4 w-4" /> Bắt đầu tạo video
                      <ArrowRight className="h-4 w-4 ml-auto" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* How it works */}
        <section className="max-w-5xl mx-auto px-4 pb-16">
          <h2 className="text-xl font-semibold text-white mb-8 text-center">Cách hoạt động</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "1", icon: Upload, title: "Upload ảnh", desc: "Tải lên ảnh sản phẩm và ảnh người mẫu" },
              { step: "2", icon: Cpu, title: "AI xử lý", desc: "ComfyUI tự động tạo video với AI models" },
              { step: "3", icon: Video, title: "Nhận video", desc: "Tải về video quảng cáo chuyên nghiệp" },
            ].map((item) => (
              <div key={item.step} className="text-center p-6 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center mx-auto mb-3 text-violet-400 font-bold text-sm">
                  {item.step}
                </div>
                <item.icon className="h-8 w-8 text-violet-400 mx-auto mb-3" />
                <h3 className="font-medium text-white mb-1">{item.title}</h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
