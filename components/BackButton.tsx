"use client";

import Link from "next/link";
import { useLang } from "./LangContext";

export default function BackButton() {
  const { lang } = useLang();
  return (
    <Link
      href="/"
      className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors group"
    >
      <svg
        className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      {lang === "zh" ? "返回首页" : "Home"}
    </Link>
  );
}
