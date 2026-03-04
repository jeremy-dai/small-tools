"use client";

import { useLang } from "./LangContext";

export default function LangToggle() {
  const { lang, toggle } = useLang();
  return (
    <button
      onClick={toggle}
      className="fixed top-4 right-4 z-50 glass-sm px-3 py-1.5 rounded-full text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors select-none"
    >
      {lang === "zh" ? "EN" : "中文"}
    </button>
  );
}
