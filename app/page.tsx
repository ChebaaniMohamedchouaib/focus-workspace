"use client";

import { useEffect } from "react";
import { requestNotificationPermission } from "../utils/notifications";
import Timer from "../components/Timer";

export default function Home() {
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  return (
    <div className="p-5 flex flex-col gap-6">
      <header>
        <h1 className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-1">
          Focus Workspace
        </h1>
        <h2 className="text-xl font-semibold">Stay in the moment, Mohamed.</h2>
      </header>
      
      <Timer />
    </div>
  );
}