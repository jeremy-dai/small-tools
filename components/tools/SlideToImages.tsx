"use client";

import { useRef, useState } from "react";
import {
  Button,
  Card,
  CardBody,
  Progress,
  Chip,
} from "@heroui/react";
import { useLang } from "@/components/LangContext";

interface GeneratedImage {
  dataUrl: string;
  pageNum: number;
  fmt: string;
}

interface FileState {
  file: File | null;
  icon: string;
  name: string;
  meta: string;
  isPPTX: boolean;
}

type Phase = "idle" | "ready" | "converting" | "done" | "error";

export default function SlideToImages() {
  const [fileState, setFileState] = useState<FileState>({
    file: null,
    icon: "",
    name: "",
    meta: "",
    isPPTX: false,
  });
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState("");
  const [format, setFormat] = useState("webp");
  const [scale, setScale] = useState("2");
  const [quality, setQuality] = useState(92);
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { lang } = useLang();
  const t = (zh: string, en: string) => (lang === "zh" ? zh : en);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  function formatSize(bytes: number) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  const handleFile = (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["pdf", "pptx", "ppt"].includes(ext)) {
      showToast(t("请选择 PDF 或 PPTX 文件", "Please select PDF or PPTX"));
      return;
    }
    const isPPTX = ext === "pptx" || ext === "ppt";
    setFileState({
      file,
      icon: isPPTX ? "📊" : "📄",
      name: file.name,
      meta: `${formatSize(file.size)} · ${ext.toUpperCase()}`,
      isPPTX,
    });
    setPhase("ready");
    setImages([]);
    setError("");
  };

  const reset = () => {
    setFileState({ file: null, icon: "", name: "", meta: "", isPPTX: false });
    setPhase("idle");
    setImages([]);
    setProgress(0);
    setProgressText("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startConvert = async () => {
    if (!fileState.file) return;
    setPhase("converting");
    setImages([]);
    setProgress(0);

    const ext = fileState.file.name.split(".").pop()?.toLowerCase() ?? "";
    const fmt = format;
    const mimeType =
      fmt === "png" ? "image/png" : fmt === "jpeg" ? "image/jpeg" : "image/webp";
    const qualityVal = quality / 100;
    const scaleVal = parseFloat(scale);

    try {
      const generated: GeneratedImage[] = [];

      if (ext === "pdf") {
        const pdfjsLib = (await import("pdfjs-dist")).default;
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const arrayBuffer = await fileState.file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const total = pdf.numPages;

        for (let i = 1; i <= total; i++) {
          setProgress(Math.round((i / total) * 100));
          setProgressText(
            t(`正在渲染第 ${i} / ${total} 页…`, `Rendering page ${i} / ${total}…`)
          );

          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: scaleVal });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d")!;
          await page.render({ canvasContext: ctx, viewport }).promise;

          const dataUrl = canvas.toDataURL(mimeType, qualityVal);
          const img = { dataUrl, pageNum: i, fmt };
          generated.push(img);
          setImages((prev) => [...prev, img]);
        }
      } else {
        // PPTX
        const JSZip = (await import("jszip")).default;
        setProgress(10);
        setProgressText(t("正在解析 PPTX 文件…", "Parsing PPTX file…"));

        const arrayBuffer = await fileState.file.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);

        const slideFiles: string[] = [];
        zip.forEach((path) => {
          if (path.match(/^ppt\/slides\/slide\d+\.xml$/)) {
            slideFiles.push(path);
          }
        });
        slideFiles.sort((a, b) => {
          const na = parseInt(a.match(/slide(\d+)/)![1]);
          const nb = parseInt(b.match(/slide(\d+)/)![1]);
          return na - nb;
        });

        if (slideFiles.length === 0)
          throw new Error(t("未找到幻灯片内容", "No slide content found"));

        let slideWidth = 960;
        let slideHeight = 540;
        try {
          const presXml = await zip.file("ppt/presentation.xml")?.async("text");
          if (presXml) {
            const m = presXml.match(/sldSz[^>]*cx="(\d+)"[^>]*cy="(\d+)"/);
            if (m) {
              slideWidth = parseInt(m[1]) / 12700;
              slideHeight = parseInt(m[2]) / 12700;
            }
          }
        } catch {}

        const cw = slideWidth * scaleVal;
        const ch = slideHeight * scaleVal;

        for (let i = 0; i < slideFiles.length; i++) {
          setProgress(Math.round(((i + 1) / slideFiles.length) * 100));
          setProgressText(
            t(
              `正在处理第 ${i + 1} / ${slideFiles.length} 页…`,
              `Processing page ${i + 1} / ${slideFiles.length}…`
            )
          );

          const canvas = document.createElement("canvas");
          canvas.width = cw;
          canvas.height = ch;
          const ctx = canvas.getContext("2d")!;
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, cw, ch);

          try {
            const slideXml = await zip.file(slideFiles[i])?.async("text");
            if (slideXml) {
              await renderSlideXml(ctx, slideXml, zip, cw, ch, scaleVal, i + 1);
            }
          } catch {
            ctx.fillStyle = "#888";
            ctx.font = `${20 * scaleVal}px sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText(`Slide ${i + 1}`, cw / 2, ch / 2);
          }

          const dataUrl = canvas.toDataURL(mimeType, qualityVal);
          const img = { dataUrl, pageNum: i + 1, fmt };
          generated.push(img);
          setImages((prev) => [...prev, img]);
        }
      }

      setPhase("done");
    } catch (err) {
      setError((err as Error).message);
      setPhase("error");
    }
  };

  const downloadSingle = (img: GeneratedImage) => {
    const a = document.createElement("a");
    a.href = img.dataUrl;
    a.download = `page_${img.pageNum}.${img.fmt}`;
    a.click();
  };

  const downloadAll = async () => {
    const JSZip = (await import("jszip")).default;
    showToast(t("正在打包…", "Packing…"));
    const zip = new JSZip();
    for (const img of images) {
      const base64 = img.dataUrl.split(",")[1];
      zip.file(`page_${img.pageNum}.${img.fmt}`, base64, { base64: true });
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    const baseName = fileState.name.replace(/\.[^.]+$/, "");
    a.download = `${baseName}_images.zip`;
    a.href = URL.createObjectURL(blob);
    a.click();
    URL.revokeObjectURL(a.href);
    showToast(t("下载开始", "Download started"));
  };

  return (
    <div className="space-y-4">
      {/* Upload */}
      {phase === "idle" && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
          }}
          className={`glass rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 select-none
            ${dragging ? "border-purple-400 bg-purple-50/60 scale-[1.01]" : "hover:bg-white/80"}`}
        >
          <div className="text-5xl mb-4">📄</div>
          <p className="text-gray-600 text-base">
            {t("拖拽文件到此处，或", "Drop file here or")}{" "}
            <span className="text-purple-500 font-semibold underline">
              {t("点击选择", "click to browse")}
            </span>
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {t("支持 PDF / PPTX 格式", "PDF or PPTX files")}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.pptx,.ppt"
            className="hidden"
            onChange={(e) =>
              e.target.files?.[0] && handleFile(e.target.files[0])
            }
          />
        </div>
      )}

      {/* File selected → settings */}
      {(phase === "ready" || phase === "converting" || phase === "done") && (
        <>
          {/* File info bar */}
          <div className="flex items-center gap-3 glass-sm rounded-xl px-4 py-3">
            <span className="text-xl">{fileState.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-700 text-sm truncate">
                {fileState.name}
              </p>
              <p className="text-xs text-gray-400">{fileState.meta}</p>
            </div>
            {phase === "ready" && (
              <button
                onClick={reset}
                className="text-gray-400 hover:text-red-400 transition-colors text-lg px-2"
              >
                ✕
              </button>
            )}
          </div>

          {/* PPTX notice */}
          {fileState.isPPTX && (
            <div className="glass-sm rounded-xl px-4 py-3 border border-amber-200/60 bg-amber-50/40">
              <p className="text-amber-700 text-sm">
                {t(
                  "💡 PPTX 将通过解析内部缩略图提取图片。如需更高质量，建议先导出为 PDF 再转换。",
                  "💡 PPTX images are extracted via internal thumbnails. For better quality, export to PDF first."
                )}
              </p>
            </div>
          )}

          {/* Controls */}
          {phase === "ready" && (
            <Card className="glass rounded-2xl" shadow="none">
              <CardBody className="p-4">
                <div className="flex flex-wrap gap-3 items-end">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-500">{t("输出格式", "Format")}</label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="w-44 px-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-white/70 outline-none focus:border-purple-400"
                    >
                      <option value="webp">{t("WebP (推荐)", "WebP (Recommended)")}</option>
                      <option value="png">{t("PNG (无损)", "PNG (Lossless)")}</option>
                      <option value="jpeg">{t("JPEG (较小)", "JPEG (Smaller)")}</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-500">{t("缩放倍数", "Scale")}</label>
                    <select
                      value={scale}
                      onChange={(e) => setScale(e.target.value)}
                      className="w-44 px-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-white/70 outline-none focus:border-purple-400"
                    >
                      <option value="1">1x</option>
                      <option value="1.5">1.5x</option>
                      <option value="2">{t("2x (推荐)", "2x (Recommended)")}</option>
                      <option value="3">{t("3x (高清)", "3x (HD)")}</option>
                    </select>
                  </div>

                  {format !== "png" && (
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-gray-500">
                        {t("质量", "Quality")}
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={100}
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                        className="w-20 px-3 py-1.5 text-sm rounded-lg border border-gray-200 bg-white/70 outline-none focus:border-purple-400"
                      />
                    </div>
                  )}

                  <Button
                    color="secondary"
                    className="ml-auto"
                    onPress={startConvert}
                  >
                    {t("开始转换", "Convert")}
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Progress */}
          {phase === "converting" && (
            <Card className="glass rounded-2xl" shadow="none">
              <CardBody className="p-6 space-y-3">
                <Progress
                  value={progress}
                  color="secondary"
                  label={progressText}
                  showValueLabel
                />
              </CardBody>
            </Card>
          )}

          {/* Result toolbar */}
          {phase === "done" && (
            <div className="flex gap-2 flex-wrap">
              <Button color="success" variant="flat" onPress={downloadAll}>
                📦 {t("打包下载 ZIP", "Download ZIP")}
              </Button>
              <Button variant="flat" color="default" onPress={reset}>
                🔄 {t("重新选择", "Reselect")}
              </Button>
              <Chip
                size="sm"
                variant="flat"
                color="success"
                className="self-center"
              >
                {images.length} {t("张图片", "images")}
              </Chip>
            </div>
          )}
        </>
      )}

      {/* Error */}
      {phase === "error" && (
        <Card className="glass rounded-2xl border-red-200" shadow="none">
          <CardBody className="p-6 space-y-3">
            <p className="text-red-600 font-medium">
              ⚠️ {t("转换失败", "Conversion Failed")}
            </p>
            <p className="text-red-500 text-sm">{error}</p>
            <Button size="sm" variant="flat" color="danger" onPress={reset}>
              {t("重试", "Retry")}
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Image grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img) => (
            <div
              key={img.pageNum}
              className="glass rounded-xl overflow-hidden group hover:-translate-y-1 transition-transform duration-200"
            >
              <img
                src={img.dataUrl}
                alt={`Page ${img.pageNum}`}
                className="w-full block bg-white"
                loading="lazy"
              />
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-sm text-gray-500">
                  {t(`第 ${img.pageNum} 页`, `Page ${img.pageNum}`)}
                </span>
                <button
                  onClick={() => downloadSingle(img)}
                  className="text-xs text-purple-500 border border-purple-200 rounded-md px-2 py-1 hover:bg-purple-50 transition-colors"
                >
                  ⬇ {t("下载", "Download")}
                </button>
              </div>
            </div>
          ))}
        </div>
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

// ---- PPTX slide renderer (ported from HTML) ----
async function renderSlideXml(
  ctx: CanvasRenderingContext2D,
  xml: string,
  zip: import("jszip"),
  cw: number,
  ch: number,
  scale: number,
  slideNum: number
) {
  const parser = new DOMParser();
  const relsPath = `ppt/slides/_rels/slide${slideNum}.xml.rels`;
  const rels: Record<string, string> = {};
  try {
    const relsXml = await zip.file(relsPath)?.async("text");
    if (relsXml) {
      const relsDoc = parser.parseFromString(relsXml, "text/xml");
      const relEls = relsDoc.getElementsByTagName("Relationship");
      for (let r = 0; r < relEls.length; r++) {
        const id = relEls[r].getAttribute("Id")!;
        let target = relEls[r].getAttribute("Target")!;
        target = target.startsWith("/")
          ? target.substring(1)
          : "ppt/slides/" + target;
        rels[id] = target
          .replace(/\/\.\.\//g, "/")
          .replace("ppt/slides/../", "ppt/");
      }
    }
  } catch {}

  const emuToPx = (emu: string | null) =>
    ((parseInt(emu ?? "0") || 0) / 12700) * scale;

  const bgMatch = xml.match(/<p:bg>[\s\S]*?<\/p:bg>/);
  if (bgMatch) {
    const c = bgMatch[0].match(/srgbClr val="([A-Fa-f0-9]{6})"/);
    if (c) {
      ctx.fillStyle = "#" + c[1];
      ctx.fillRect(0, 0, cw, ch);
    }
  }

  const spTreeMatch = xml.match(/<p:spTree[\s\S]*<\/p:spTree>/);
  if (!spTreeMatch) return;
  const spTree = spTreeMatch[0];

  const shapes: { type: string; xml: string }[] = [];
  const spRegex = /<p:sp>[\s\S]*?<\/p:sp>/g;
  const picRegex = /<p:pic>[\s\S]*?<\/p:pic>/g;
  let m: RegExpExecArray | null;
  while ((m = spRegex.exec(spTree))) shapes.push({ type: "sp", xml: m[0] });
  while ((m = picRegex.exec(spTree))) shapes.push({ type: "pic", xml: m[0] });

  for (const shape of shapes) {
    const offM = shape.xml.match(/<a:off x="(-?\d+)" y="(-?\d+)"/);
    const extM = shape.xml.match(/<a:ext cx="(\d+)" cy="(\d+)"/);
    if (!offM || !extM) continue;

    const x = emuToPx(offM[1]);
    const y = emuToPx(offM[2]);
    const w = emuToPx(extM[1]);
    const h = emuToPx(extM[2]);

    if (shape.type === "pic") {
      const embedM = shape.xml.match(/r:embed="(rId\d+)"/);
      if (embedM && rels[embedM[1]]) {
        try {
          const blob = await zip.file(rels[embedM[1]])?.async("blob");
          if (blob) {
            const bmp = await createImageBitmap(blob);
            ctx.drawImage(bmp, x, y, w, h);
          }
        } catch {}
      }
      continue;
    }

    const solidFill = shape.xml.match(/<a:solidFill>[\s\S]*?<\/a:solidFill>/);
    if (solidFill) {
      const c = solidFill[0].match(/srgbClr val="([A-Fa-f0-9]{6})"/);
      if (c) {
        ctx.fillStyle = "#" + c[1];
        ctx.beginPath();
        const r = Math.min(w, h) * 0.05;
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
      }
    }

    const paragraphs = shape.xml.match(/<a:p>[\s\S]*?<\/a:p>/g);
    if (!paragraphs) continue;

    const firstSzM = shape.xml.match(/<a:rPr[^>]*sz="(\d+)"/);
    const baseFontSize = firstSzM
      ? (parseInt(firstSzM[1]) / 100) * scale
      : 18 * scale;

    const lineCount =
      paragraphs.filter((p) => p.includes("<a:r>")).length || 1;
    const totalTextH = lineCount * baseFontSize * 1.4;
    let textY = y + (h - totalTextH) / 2 + baseFontSize;

    for (const para of paragraphs) {
      const runs = para.match(/<a:r>[\s\S]*?<\/a:r>/g);
      if (!runs) {
        textY += baseFontSize * 1.4;
        continue;
      }

      const algnM = para.match(/<a:pPr[^>]*algn="([^"]*)"/);
      let align = "left";
      if (algnM) {
        if (algnM[1] === "ctr") align = "center";
        else if (algnM[1] === "r") align = "right";
      }

      let lineText = "";
      let fontSize = baseFontSize;
      let fontColor = "#000000";
      let bold = false;

      for (const run of runs) {
        const szM = run.match(/<a:rPr[^>]*sz="(\d+)"/);
        if (szM) fontSize = (parseInt(szM[1]) / 100) * scale;
        const clrM = run.match(/srgbClr val="([A-Fa-f0-9]{6})"/);
        if (clrM) fontColor = "#" + clrM[1];
        bold = /<a:rPr[^>]*b="1"/.test(run);
        const textM = run.match(/<a:t>([\s\S]*?)<\/a:t>/);
        if (textM) lineText += textM[1];
      }

      if (lineText.trim()) {
        ctx.font = `${bold ? "bold " : ""}${fontSize}px sans-serif`;
        ctx.fillStyle = fontColor;
        ctx.textBaseline = "top";

        let tx: number;
        if (align === "center") {
          ctx.textAlign = "center";
          tx = x + w / 2;
        } else if (align === "right") {
          ctx.textAlign = "right";
          tx = x + w - 8 * scale;
        } else {
          ctx.textAlign = "left";
          tx = x + 8 * scale;
        }
        ctx.fillText(lineText, tx, textY);
      }
      textY += fontSize * 1.4;
    }
  }
}
