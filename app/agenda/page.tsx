"use client";

import Appointments from "../../components/Appointments";
import { PageHeader } from "../../components/ui/PageHeader";
import { useSettings } from "../../components/Providers";

export default function AgendaPage() {
  const { t } = useSettings();

  return (
    <div className="p-4 flex flex-col gap-5 max-w-md mx-auto pb-28">
      <PageHeader 
        title={t("navAgenda") || "جدول المواعيد"} 
        subtitle="تنظيم جدولك الدراسي والمهني والتنبيهات"
      />
      <Appointments />
    </div>
  );
}
