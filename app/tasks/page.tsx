"use client";

import FollowUps from "../../components/FollowUps";
import { PageHeader } from "../../components/ui/PageHeader";
import { useSettings } from "../../components/Providers";

export default function TasksPage() {
  const { t } = useSettings();

  return (
    <div className="p-4 flex flex-col gap-5 max-w-md mx-auto pb-28">
      <PageHeader 
        title={t("navTasks") || "المهام والمتابعات"} 
        subtitle="تنظيم المهام الأسبوعية وتتبع الإنجاز"
      />
      <FollowUps />
    </div>
  );
}
