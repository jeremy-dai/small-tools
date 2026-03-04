"use client";

import ToolCard from "@/components/ToolCard";
import { useLang } from "@/components/LangContext";

const tools = [
  {
    titleZh: "PDF 文本提取",
    titleEn: "PDF Text Extractor",
    descriptionZh: "上传 PDF 文件，快速提取全部文本内容，支持复制和下载 TXT。",
    descriptionEn:
      "Upload a PDF and instantly extract all text content. Copy or download as TXT.",
    icon: "📄",
    href: "/tools/pdf-extractor",
    gradient: "bg-gradient-to-br from-blue-400 to-blue-600",
    tag: "PDF",
  },
  {
    titleZh: "幻灯片转图片",
    titleEn: "Slides to Images",
    descriptionZh:
      "将 PDF 或 PPTX 文件的每一页转换为高清图片，支持 PNG/JPEG/WebP 和批量下载 ZIP。",
    descriptionEn:
      "Convert each page of a PDF or PPTX to high-res images. Supports PNG/JPEG/WebP and ZIP batch download.",
    icon: "🖼️",
    href: "/tools/slide-to-images",
    gradient: "bg-gradient-to-br from-purple-400 to-purple-600",
    tag: "PDF · PPTX",
  },
];

export default function Home() {
  const { lang } = useLang();
  const t = (zh: string, en: string) => (lang === "zh" ? zh : en);

  return (
    <main className="min-h-screen px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-xs tracking-widest text-gray-400 uppercase mb-6 font-medium">
            Browser-based · No upload · Privacy-first
          </p>
          <h1 className="text-6xl font-bold text-gray-900 mb-4 tracking-tight">
            Tiny<span className="text-blue-500">Tools</span>
          </h1>
          <p className="text-gray-400 text-base">
            {t(
              "实用小工具集合，运行在浏览器中，无需上传服务器",
              "A collection of handy browser-based tools. No server, no upload."
            )}
          </p>
        </div>

        {/* Tool grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <ToolCard key={tool.href} {...tool} />
          ))}
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-16">
          {t(
            "所有处理均在本地浏览器完成，文件不会上传至任何服务器",
            "All processing happens locally in your browser. Your files are never uploaded."
          )}
        </p>
      </div>
    </main>
  );
}
