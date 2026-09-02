"use client";

import { useEffect } from "react";
import { requestNotificationPermission } from "../utils/notifications";
import Timer from "../components/Timer";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../lib/storage/db";
import { useSettings } from "../components/Providers";

export default function Home() {
  const { t } = useSettings();
  const usernameSetting = useLiveQuery(() => db.settings.get('username'));
  const username = usernameSetting?.value || "";
  
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  return (
    <div className="p-5 flex flex-col gap-6">
      <header>
        <h1 className="text-xs font-bold text-muted tracking-widest uppercase mb-2">
          {t("focusWorkspace")}
        </h1>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-semibold text-foreground">
              {t("stayInMoment")}{username ? `, ${username}` : '.'}
            </h2>
          </div>
        </div>
      </header>
      
      <Timer />
    </div>
  );
}