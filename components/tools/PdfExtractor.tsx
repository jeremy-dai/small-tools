"use client";

import { useRef, useState } from "react";
import { Button, Card, CardBody, Progress, Chip } from "@heroui/react";
import { useLang } from "@/components/LangContext";

interface State {
  phase: "idle" | "loading" | "done" | "error";
  fileName: string;
  pageCount: number;
  progress: number;
  progressText: string;
  text: string;
  error: string;
}

const INITIAL: State = {
  phase: "idle",
  fileName: "",
  pageCount: 0,
  progress: 0,
  progressText: "",
  text: "",
  error: "",
};

export default function PdfExtractor() {
  const [state, setState] = useState<State>(INITIAL);
  const [toast, setToast] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { lang } = useLang();
  const t = (zh: string, en: string) => (lang === "zh" ? zh : en);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const reset = () => setState(INITIAL);

  const processFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      showToast(t("请选择 PDF 文件", "Please select a PDF file"));
      return;
    }

    setState((s) => ({
      ...s,
      phase: "loading",
      fileName: file.name,
      progress: 0,
      progressText: t("正在读取文件…", "Reading file…"),
    }));

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;

      setState((s) => ({ ...s, pageCount: totalPages }));

      let fullText = "";
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join("");
        fullText += `--- Page ${i} ---\n${pageText}\n\n`;

        setState((s) => ({
          ...s,
          progress: Math.round((i / totalPages) * 100),
          progressText: t(
            `正在提取第 ${i} / ${totalPages} 页…`,
            `Extracting page ${i} / ${totalPages}…`
          ),
        }));
      }

      const extracted = fullText.trim();
      setState((s) => ({
        ...s,
        phase: "done",
        text:
          extracted ||
          t(
            "（未提取到文本，该 PDF 可能为扫描件）",
            "(No text found. This PDF may be a scan.)"
          ),
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        phase: "error",
        error: (err as Error).message,
      }));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const copyText = () => {
    navigator.clipboard
      .writeText(state.text)
      .then(() => showToast(t("已复制到剪贴板", "Copied!")));
  };

  const downloadText = () => {
    const blob = new Blob([state.text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = state.fileName.replace(".pdf", "") + ".txt";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast(t("开始下载", "Downloading…"));
  };

  return (
    <div className="space-y-4">
      {/* Upload area */}
      {state.phase === "idle" && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`glass rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 select-none
            ${dragging ? "border-blue-400 bg-blue-50/60 scale-[1.01]" : "hover:bg-white/80"}`}
        >
          <div className="text-5xl mb-4">📁</div>
          <p className="text-gray-600 text-base">
            {t("拖拽文件到此处，或", "Drop PDF here or")}{" "}
            <span className="text-blue-500 font-semibold underline">
              {t("点击选择", "click to browse")}
            </span>
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {t("支持 .pdf 格式", "PDF files only")}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={(e) =>
              e.target.files?.[0] && processFile(e.target.files[0])
            }
          />
        </div>
      )}

      {/* Loading state */}
      {state.phase === "loading" && (
        <Card className="glass rounded-2xl" shadow="none">
          <CardBody className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📎</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-700 truncate">
                  {state.fileName}
                </p>
                {state.pageCount > 0 && (
                  <Chip size="sm" variant="flat" className="mt-1">
                    {state.pageCount} {t("页", "pages")}
                  </Chip>
                )}
              </div>
            </div>
            <Progress
              value={state.progress}
              color="primary"
              className="w-full"
              label={state.progressText}
              showValueLabel
            />
          </CardBody>
        </Card>
      )}

      {/* Done state */}
      {state.phase === "done" && (
        <>
          <div className="flex items-center gap-3 glass-sm rounded-xl px-4 py-3">
            <span>📎</span>
            <span className="flex-1 font-medium text-gray-700 truncate text-sm">
              {state.fileName}
            </span>
            <Chip size="sm" variant="flat" color="success">
              {state.pageCount} {t("页", "pages")}
            </Chip>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="flat" color="primary" onPress={copyText}>
              📋 {t("复制文本", "Copy Text")}
            </Button>
            <Button
              size="sm"
              variant="flat"
              color="primary"
              onPress={downloadText}
            >
              💾 {t("下载 TXT", "Download TXT")}
            </Button>
            <Button size="sm" variant="flat" color="default" onPress={reset}>
              🔄 {t("重新选择", "Reselect")}
            </Button>
          </div>

          <Card className="glass rounded-2xl" shadow="none">
            <CardBody className="p-0">
              <pre className="p-6 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words max-h-[480px] overflow-y-auto font-sans">
                {state.text}
              </pre>
            </CardBody>
          </Card>
        </>
      )}

      {/* Error state */}
      {state.phase === "error" && (
        <Card className="glass rounded-2xl border-red-200" shadow="none">
          <CardBody className="p-6 space-y-3">
            <p className="text-red-600 font-medium">
              ⚠️ {t("提取失败", "Extraction Failed")}
            </p>
            <p className="text-red-500 text-sm">{state.error}</p>
            <Button size="sm" variant="flat" color="danger" onPress={reset}>
              {t("重试", "Retry")}
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 glass px-5 py-2.5 rounded-full text-sm text-gray-700 shadow-lg z-50 pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
