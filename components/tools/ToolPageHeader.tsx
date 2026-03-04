"use client";

import { useLang } from "@/components/LangContext";

interface ToolPageHeaderProps {
  titleZh: string;
  titleEn: string;
  descriptionZh: string;
  descriptionEn: string;
  icon: string;
  gradient: string;
}

export default function ToolPageHeader({
  titleZh,
  titleEn,
  descriptionZh,
  descriptionEn,
  icon,
  gradient,
}: ToolPageHeaderProps) {
  const { lang } = useLang();
  return (
    <div className="mb-8 rounded-2xl overflow-hidden shadow-sm border border-gray-100 bg-white">
      {/* Colored banner — mirrors the card top panel */}
      <div className={`${gradient} h-28 flex items-center justify-center`}>
        <span className="text-5xl drop-shadow-sm">{icon}</span>
      </div>
      {/* Title + description */}
      <div className="px-6 py-5">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          {lang === "zh" ? titleZh : titleEn}
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          {lang === "zh" ? descriptionZh : descriptionEn}
        </p>
      </div>
    </div>
  );
}
