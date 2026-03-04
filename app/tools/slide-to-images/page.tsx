import SlideToImages from "@/components/tools/SlideToImages";
import BackButton from "@/components/BackButton";
import ToolPageHeader from "@/components/tools/ToolPageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Slides to Images — TinyTools",
  description:
    "Convert each page of a PDF or PPTX file into high-quality images. Download individually or as a ZIP.",
};

export default function SlideToImagesPage() {
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <BackButton />
        <ToolPageHeader
          titleZh="幻灯片转图片"
          titleEn="Slides to Images"
          descriptionZh="将 PDF 或 PPTX 文件的每一页转换为高清图片，支持 PNG / JPEG / WebP 格式及批量 ZIP 下载。所有处理在浏览器本地完成。"
          descriptionEn="Convert each page of a PDF or PPTX into high-quality images. Supports PNG/JPEG/WebP and batch ZIP download. All processing is local."
          icon="🖼️"
          gradient="bg-gradient-to-br from-purple-400 to-purple-600"
        />
        <SlideToImages />
      </div>
    </main>
  );
}
