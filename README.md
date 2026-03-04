# TinyTools

A growing collection of browser-based utility tools — all processing happens locally, no files are uploaded to any server.

Live: [Deployed on Vercel](#) <!-- update after first deploy -->

---

## Tools

| Tool | Route | Description |
|------|-------|-------------|
| PDF 文本提取 / PDF Text Extractor | `/tools/pdf-extractor` | Extract all text from a PDF file; copy or download as TXT |
| 幻灯片转图片 / Slides to Images | `/tools/slide-to-images` | Convert each page of a PDF or PPTX to PNG/JPEG/WebP; download as ZIP |

---

## Tech Stack

- **Next.js 15** — App Router, static export
- **HeroUI v2** (`@heroui/react`) — UI component library
- **Tailwind CSS v3** — utility-first styling
- **framer-motion** — animations (peer dep of HeroUI)
- **pdfjs-dist** — PDF rendering in the browser (worker loaded from CDN)
- **jszip** — ZIP creation for bulk image download

---

## UI / UX Design Notes

### Visual Style — Clean & Minimal

- **Background**: `from-blue-50/80 to-white` gradient — clean, no decorative blobs
- **Homepage header**: ALL-CAPS tracking label above a large `text-6xl` bold title; subtitle in light gray
- **Tool cards**: colored top panel with the emoji icon centered; frosted pill tag overlay in the corner; white content area below with title, description, and a hover-reveal "Open Tool →" label. The entire card is a `<Link>` — no separate button.
- **Tool page headers**: mirror the card design — same colored banner + icon, then title and description in a white rounded panel below
- **Typography**: system sans-serif; `gray-900` headings, `gray-400` subtitles/descriptions
- **Glass utilities**: `.glass` / `.glass-sm` defined in `globals.css` — used inside tool components for drop zones, info panels, and cards

### Homepage

- Centered header with ALL-CAPS tracking subtitle
- Responsive card grid (1 → 2 → 3 columns); each card is a `ToolCard` component
- Cards are extensible — add a new entry to the `tools` array in `app/page.tsx`

### Tool Pages

- Consistent layout: back button → colored header banner → tool component
- Upload area supports **drag-and-drop** and **click-to-browse**
- Progress shown with HeroUI `<Progress>` component
- Toast notifications for clipboard copy and download events

### Adding a New Tool

1. Create `components/tools/MyTool.tsx` (client component)
2. Create `app/tools/my-tool/page.tsx` (server component wrapper)
3. Add an entry to the `tools` array in `app/page.tsx`

---

## Development

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build check
```

## Deploy to Vercel

Push to GitHub and import the repository in Vercel — it auto-detects Next.js.
No `vercel.json` required; all routes are statically pre-rendered.

---

## Project Structure

```
small-tools/
├── app/
│   ├── layout.tsx              # Root layout, clean gradient background
│   ├── page.tsx                # Homepage tool grid
│   ├── providers.tsx           # "use client" HeroUIProvider + LangToggle wrapper
│   ├── globals.css             # Tailwind base + .glass utility classes
│   └── tools/
│       ├── pdf-extractor/page.tsx
│       └── slide-to-images/page.tsx
├── components/
│   ├── ToolCard.tsx            # Homepage card (colored banner + white content area)
│   ├── BackButton.tsx          # Back-to-home button
│   ├── LangContext.tsx         # ZH/EN language context + useLang() hook
│   ├── LangToggle.tsx          # Floating language toggle button
│   └── tools/
│       ├── ToolPageHeader.tsx  # Tool page header (mirrors card design)
│       ├── PdfExtractor.tsx    # PDF text extraction logic + UI
│       └── SlideToImages.tsx   # Slide → image conversion logic + UI
├── assets/                     # Legacy standalone HTML prototypes (gitignored)
├── tailwind.config.js
├── next.config.ts
└── package.json
```
