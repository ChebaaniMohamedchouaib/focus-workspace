"use client";

import Link from "next/link";
import { useSettings } from "../../components/Providers";

export default function OfflinePage() {
  const { t } = useSettings();

  return (
    <div className="p-5 flex flex-col items-center justify-center h-full gap-6 text-center">
      <div className="text-6xl mb-4">📴</div>
      <h1 className="text-2xl font-bold text-foreground">أنت غير متصل بالإنترنت</h1>
      <p className="text-muted text-sm max-w-[250px]">
        هذه الصفحة غير متوفرة حالياً في وضع عدم الاتصال (Offline). ولكن يمكنك الاستمرار في استخدام المؤقت والملاحظات!
      </p>
      <Link 
        href="/"
        className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold mt-4 hover:opacity-90 transition-opacity"
      >
        العودة للرئيسية
      </Link>
    </div>
  );
}
