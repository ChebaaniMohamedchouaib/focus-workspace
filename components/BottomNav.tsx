"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettings } from "./Providers";
import { Clock, Calendar, StickyNote, CheckSquare, Settings } from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useSettings();

  const tabs = [
    { name: t("navFocus"), path: "/", icon: Clock },
    { name: t("navTasks"), path: "/tasks", icon: CheckSquare },
    { name: t("navAgenda"), path: "/agenda", icon: Calendar },
    { name: t("navNotes"), path: "/notes", icon: StickyNote },
    { name: t("navSettings"), path: "/settings", icon: Settings },
  ];

  return (
    <nav 
      className="absolute bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-border/70 z-50 transition-colors"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex justify-around items-center h-16 px-1 max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = pathname === tab.path;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`relative flex flex-col items-center justify-center w-full h-full py-1 gap-1 transition-all duration-200 group ${
                isActive ? "text-primary" : "text-muted hover:text-foreground"
              }`}
            >
              <div 
                className={`flex items-center justify-center w-10 h-7 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? "bg-primary/15 text-primary scale-105" 
                    : "group-hover:bg-surface-elevated text-muted"
                }`}
              >
                <Icon size={19} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className={`text-[10px] font-medium tracking-tight transition-colors ${
                isActive ? 'text-primary font-bold' : 'text-muted'
              }`}>
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
