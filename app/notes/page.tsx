"use client";

import Notes from "../../components/Notes";
import { PageHeader } from "../../components/ui/PageHeader";
import { useSettings } from "../../components/Providers";

export default function NotesPage() {
  const { t } = useSettings();

  return (
    <div className="p-4 flex flex-col gap-5 max-w-md mx-auto pb-28">
      <PageHeader 
        title={t("navNotes") || "الملاحظات اللاصقة"} 
        subtitle="تدوين الأفكار والملاحظات والخواطر السريعة"
      />
      <Notes />
    </div>
  );
}
