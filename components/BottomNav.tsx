"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: "Focus", path: "/", icon: "⏱️" },
    { name: "Agenda", path: "/agenda", icon: "📅" },
    { name: "Notes", path: "/notes", icon: "📝" },
    { name: "Tasks", path: "/tasks", icon: "✅" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0A0A0A] border-t border-[#222] pb-safe z-50">
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.path;
          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 ${
                isActive ? "text-white" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-[10px] font-semibold tracking-wide">
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
