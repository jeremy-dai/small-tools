"use client";

import { HeroUIProvider } from "@heroui/react";
import { LangProvider } from "@/components/LangContext";
import LangToggle from "@/components/LangToggle";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <HeroUIProvider>
      <LangProvider>
        <LangToggle />
        {children}
      </LangProvider>
    </HeroUIProvider>
  );
}
