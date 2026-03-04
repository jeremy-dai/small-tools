"use client";

import Link from "next/link";
import { useLang } from "./LangContext";

interface ToolCardProps {
  titleZh: string;
  titleEn: string;
  descriptionZh: string;
  descriptionEn: string;
  icon: string;
  href: string;
  gradient: string;
  tag?: string;
}

export default function ToolCard({
  titleZh,
  titleEn,
  descriptionZh,
  descriptionEn,
  icon,
  href,
  gradient,
  tag,
}: ToolCardProps) {
  const { lang } = useLang();

  return (
    <Link
      href={href}
      className="group block rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 bg-white"
    >
      {/* Colored top panel */}
      <div className={`relative ${gradient} h-40 flex items-center justify-center`}>
        <span className="text-5xl drop-shadow-sm">{icon}</span>
        {tag && (
          <span className="absolute top-4 right-4 text-xs text-white/90 border border-white/40 rounded-full px-2.5 py-0.5 backdrop-blur-sm bg-white/10 font-medium tracking-wide">
            {tag}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900 leading-tight tracking-tight">
            {lang === "zh" ? titleZh : titleEn}
          </h2>
        </div>
        <p className="text-sm text-gray-500 leading-relaxed">
          {lang === "zh" ? descriptionZh : descriptionEn}
        </p>
        <div className="mt-2 flex items-center gap-1 text-blue-500 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <span>{lang === "zh" ? "打开工具" : "Open Tool"}</span>
          <span className="group-hover:translate-x-0.5 transition-transform duration-200">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
