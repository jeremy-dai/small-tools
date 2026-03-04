import PdfExtractor from "@/components/tools/PdfExtractor";
import BackButton from "@/components/BackButton";
import ToolPageHeader from "@/components/tools/ToolPageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Text Extractor — TinyTools",
  description: "Upload a PDF and extract all text content instantly in your browser.",
};

export default function PdfExtractorPage() {
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <BackButton />
        <ToolPageHeader
          titleZh="PDF 文本提取"
          titleEn="PDF Text Extractor"
          descriptionZh="上传 PDF 文件，快速提取所有文本内容。所有处理在浏览器本地完成，不会上传任何文件。"
          descriptionEn="Upload a PDF and extract all text content instantly. All processing happens locally in your browser."
          icon="📄"
          gradient="bg-gradient-to-br from-blue-400 to-blue-600"
        />
        <PdfExtractor />
      </div>
    </main>
  );
}
