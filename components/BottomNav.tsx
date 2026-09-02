"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettings } from "./Providers";

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useSettings();

  const tabs = [
    { name: t("navFocus"), path: "/", icon: "⏱️" },
    { name: t("navAgenda"), path: "/agenda", icon: "📅" },
    { name: t("navNotes"), path: "/notes", icon: "📝" },
    { name: t("navTasks"), path: "/tasks", icon: "✅" },
    { name: t("navSettings"), path: "/settings", icon: "⚙️" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border pb-safe z-50">
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.path;
          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 ${
                isActive ? "text-primary" : "text-muted hover:text-foreground"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-[10px] font-semibold tracking-wide text-foreground">
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
