"use client";

import Link from "next/link";
import { useSettings } from "../../components/Providers";
import { PageHeader } from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { 
  Clock, 
  CheckSquare, 
  Calendar, 
  StickyNote, 
  Volume2, 
  Maximize2, 
  PlusCircle, 
  Smartphone, 
  Database, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  ChevronDown,
  Info
} from "lucide-react";
import { useState } from "react";

interface FeatureSection {
  id: string;
  icon: React.ReactNode;
  badge: string;
  title: string;
  description: string;
  howToUse: string[];
  tips: string[];
  linkPath: string;
  linkLabel: string;
}

export default function HelpPage() {
  const { t, language } = useSettings();
  const [expandedSection, setExpandedSection] = useState<string | null>("timer");

  const ArrowIcon = language === "ar" ? ArrowLeft : ArrowRight;

  const features: FeatureSection[] = [
    {
      id: "timer",
      icon: <Clock className="text-primary" size={20} />,
      badge: language === "ar" ? "الإنتاجية القصوى" : "Productivity",
      title: language === "ar" ? "مؤقت التركيز وبومودورو (Focus Timer)" : "Focus Timer & Pomodoro",
      description: language === "ar"
        ? "أداة متطورة لإدارة فترات العمل العميق وفق تقنية بومودورو، مع خيارات مرنة لتحديد الأوقات ومتابعة سجل الإنجاز."
        : "Advanced tool for deep work intervals using Pomodoro technique, with flexible duration settings and session history tracking.",
      howToUse: language === "ar" ? [
        "اختر فترة زمنية جاهزة (25 دقيقة، 45 دقيقة، أو 60 دقيقة) أو اضغط 'مخصص' لتحديد ساعات ودقائق وثوانٍ يدوياً.",
        "اضغط على 'بدء' للانطلاق في جلسة التركيز، أو 'إيقاف مؤقت' لأخذ استراحة.",
        "يمكنك إعادة الضبط في أي وقت بالضغط على زر 'إعادة الضبط'.",
        "عند اكتمال الجلسة، يُحفظ الوقت تلقائياً في سجل الجلسات المكتملة وتصدر رنة تنبيه صوتية."
      ] : [
        "Select a preset duration (25m, 45m, 60m) or choose 'Custom' to set exact hours, minutes, and seconds.",
        "Click 'Start' to begin your focus session, or 'Pause' to take a quick break.",
        "Reset the session anytime using the 'Reset' button.",
        "Upon completion, the session is saved automatically in your history log with a chime alert."
      ],
      tips: language === "ar" ? [
        "يمكنك تسمية جلسة التركيز (مثل: كتابة تقرير، دراسة برمجة) لتنظيم سجل إنجازاتك اليومية.",
        "فعّل صوت المطر المحيطي عبر أيقونة مكبر الصوت لتقليل التشتت الخارجي."
      ] : [
        "Give your focus session a title to keep track of what you accomplished.",
        "Turn on the ambient rain sound via the speaker icon to drown out distractions."
      ],
      linkPath: "/",
      linkLabel: language === "ar" ? "الانتقال للمؤقت" : "Go to Timer",
    },
    {
      id: "ambient",
      icon: <Volume2 className="text-sky-400" size={20} />,
      badge: language === "ar" ? "أصوات هادئة" : "Ambient Sound",
      title: language === "ar" ? "صوت المطر المحيطي (Ambient Rain)" : "Ambient Rain Generator",
      description: language === "ar"
        ? "نظام صوتي مولّد مباشرة عبر Web Audio API بدون تحميل أي ملفات خارجية ثقيلة، يحجب الضجيج ويساعد الدماغ على الاسترخاء والتركيز."
        : "Procedural rain sound synthesis using Web Audio API with zero external media downloads, masking ambient noise for deep concentration.",
      howToUse: language === "ar" ? [
        "في الشاشة الرئيسية، اضغط على زر 'صوت المطر' الموضح بأيقونة مكبر الصوت لتشغيله فوراً.",
        "يعمل الصوت في الخلفية بسلاسة أثناء عملك على المهام أو الملاحظات.",
        "اضغط على الزر مرة أخرى لإيقاف الصوت في أي وقت."
      ] : [
        "On the home screen, tap the 'Rain Sound' button with the speaker icon to start playback.",
        "Audio plays in the background while you work on tasks or notes.",
        "Tap the button again anytime to toggle playback off."
      ],
      tips: language === "ar" ? [
        "الصوت مولّد برمجياً (Procedural) ولا يستهلك باقة الإنترنت مطلقاً ويعمل في وضع عدم الاتصال (Offline)."
      ] : [
        "The sound is procedurally synthesized on-device, consuming 0 KB of internet data."
      ],
      linkPath: "/",
      linkLabel: language === "ar" ? "تجربة الصوت" : "Try Audio",
    },
    {
      id: "pip",
      icon: <Maximize2 className="text-indigo-400" size={20} />,
      badge: language === "ar" ? "شاشة عائمة" : "Multitasking",
      title: language === "ar" ? "مؤقت عائم صورة داخل صورة (Picture-in-Picture)" : "Floating Picture-in-Picture Timer",
      description: language === "ar"
        ? "إمكانية إبقاء عداد المؤقت ظاهراً فوق جميع نوافذك وتطبيقاتك الأخرى أثناء تصفحك للإنترنت أو عملك على برامج أخرى."
        : "Keep your countdown timer visible above all other windows and applications while browsing or working in other software.",
      howToUse: language === "ar" ? [
        "اضغط على زر (PiP) بجوار المؤقت في الصفحة الرئيسية.",
        "ستفتح نافذة صغيرة عائمة للمؤقت يمكنك تحريكها وتكبيرها وتثبيتها في أي زاوية من شاشتك.",
        "يمكنك التحكم بالمؤقت ومراقبته دون الحاجة لفتح علامة تبويب الموقع."
      ] : [
        "Click the PiP button next to the timer on the home dashboard.",
        "A compact floating window appears containing the live countdown timer.",
        "Keep track of your time while coding, reading, or designing in other apps."
      ],
      tips: language === "ar" ? [
        "ميزة ممتازة جداً لمستخدمي الحواسيب المحمولة والشاشات المتعددة."
      ] : [
        "Ideal for dual-screen setups and laptop multitasking."
      ],
      linkPath: "/",
      linkLabel: language === "ar" ? "عرض المؤقت" : "View Timer",
    },
    {
      id: "tasks",
      icon: <CheckSquare className="text-emerald-400" size={20} />,
      badge: language === "ar" ? "إدارة المهام" : "Task Tracking",
      title: language === "ar" ? "قائمة المهام الذكية (Tasks & FollowUps)" : "Smart Tasks & Follow-ups",
      description: language === "ar"
        ? "نظام ذكي لتسجيل ومتابعة المهام مع حساب تلقائي لمعدل الإنجاز وتصنيف زمني فوري حسب الاستحقاق."
        : "Intelligent to-do manager with automatic completion rate calculations and real-time date grouping.",
      howToUse: language === "ar" ? [
        "إضافة مهمة: أدخل نص المهمة وحدد تاريخ استحقاقها (اليوم، غداً، أو اختر تاريخاً مخصصاً).",
        "عرض وتعديل المهمة: انقر فوق أي مهمة لفتح نافذة التفاصيل الكاملة، وتعديل نصها، وتغيير تاريخها، أو نسخها.",
        "إكمال المهمة: اضغط على مربع الاختيار (Checkbox) لتمييزها كمكتملة.",
        "التصفية: استخدم أزرار التبويب السريعة (الكل، اليوم، هذا الأسبوع، المكتملة) للتركيز على أولوياتك."
      ] : [
        "Add Task: Type the task description and pick a due date (Today, Tomorrow, or pick from calendar).",
        "View & Edit: Click any task to open its full modal, edit description, reschedule, or copy text.",
        "Complete: Click the checkbox to toggle completed state.",
        "Filter: Use the quick filters (All, Today, This Week, Done) to focus on immediate priorities."
      ],
      tips: language === "ar" ? [
        "المهام المتأخرة تظهر تلقائياً في قسم خاص باللون الأحمر لتنبيهك بضرورة معالجتها.",
        "يمكنك إضافة مهام سريعة مباشرة من الصفحة الرئيسية أو من الزر العائم."
      ] : [
        "Overdue tasks are flagged in a dedicated section with red alert badges.",
        "Add tasks instantly from the home dashboard or the floating action button."
      ],
      linkPath: "/tasks",
      linkLabel: language === "ar" ? "فتح المهام" : "Open Tasks",
    },
    {
      id: "agenda",
      icon: <Calendar className="text-amber-400" size={20} />,
      badge: language === "ar" ? "المواعيد" : "Schedule",
      title: language === "ar" ? "الأجندة وجدولة المواعيد (Agenda & Appointments)" : "Agenda & Appointment Scheduler",
      description: language === "ar"
        ? "تنظيم مواعيدك واجتماعاتك ومحاضراتك مع تحديد التوقيت والمكان والتنبيهات المسبقة."
        : "Schedule meetings, lectures, and events with exact times, venues, and custom advance alarm offsets.",
      howToUse: language === "ar" ? [
        "اضغط 'موعد جديد' ثم حدد العنوان، التاريخ، توقيت البداية، ومكان الموعد.",
        "حدد خيار 'تنبيه قبل' (مثلاً: 15 دقيقة) لتذكيرك قبل حلول الموعد.",
        "استعرض المواعيد اليومية بوضوح مع شارات مميزة للوقت والموقع."
      ] : [
        "Click 'New Appointment' and fill in title, date, time, and venue location.",
        "Configure 'Alert Before' (e.g. 15 minutes) to receive reminder notifications.",
        "Browse your day schedule with clear visual cards for each appointment."
      ],
      tips: language === "ar" ? [
        "تأكد من تفعيل إذن الإشعارات من صفحة الإعدادات لتصلك رنات التنبيه حتى لو كان المتصفح مصغراً."
      ] : [
        "Enable notifications in Settings to receive alerts even when the browser is minimized."
      ],
      linkPath: "/agenda",
      linkLabel: language === "ar" ? "فتح الأجندة" : "Open Agenda",
    },
    {
      id: "notes",
      icon: <StickyNote className="text-amber-400" size={20} />,
      badge: language === "ar" ? "تدوين الأفكار" : "Sticky Notes",
      title: language === "ar" ? "الملاحظات اللاصقة والخواطر (Sticky Notes)" : "Sticky Notes & Thought Canvas",
      description: language === "ar"
        ? "مساحة مرنة لتدوين الأفكار والملاحظات الملونة للرجوع إليها في أي وقت دون قيود."
        : "A vibrant space for jotting down fleeting thoughts and color-coded sticky notes for easy recall.",
      howToUse: language === "ar" ? [
        "إنشاء ملاحظة: اضغط 'ملاحظة جديدة'، اكتب الفكرة، واختر اللون المفضل (افتراضي، زمردي، بنفسجي، عنبري، أزرق).",
        "عرض كامل وتعديل: انقر على أي بطاقة ملاحظة لتفتح لك نافذة كاملة تظهر النص كاملاً بدون قص.",
        "التعديل في النافذة: يمكنك تعديل النص، تغيير اللون، ومطالعة عدد الكلمات وتاريخ آخر تعديل.",
        "نسخ أو حذف: زر لنسخ النص بنقرة واحدة وزر لحذف الملاحظة مع تأكيد الحماية."
      ] : [
        "Create Note: Click 'New Note', type your thoughts, and choose a palette color.",
        "Full View & Edit: Click on any note card to open the rich modal displaying full uncapped text.",
        "Modal Features: Edit content, switch theme colors, view word counters, and check update timestamps.",
        "Actions: One-click copy to clipboard and safe deletion with confirmation."
      ],
      tips: language === "ar" ? [
        "تظهر آخر ملاحظتين في الصفحة الرئيسية تحت صندوق التفكير السريع مع إمكانية فتحهما مباشرة."
      ] : [
        "Recent notes appear right on your home screen for rapid access."
      ],
      linkPath: "/notes",
      linkLabel: language === "ar" ? "فتح الملاحظات" : "Open Notes",
    },
    {
      id: "quickadd",
      icon: <PlusCircle className="text-rose-400" size={20} />,
      badge: language === "ar" ? "الزر العائم" : "Fast Actions",
      title: language === "ar" ? "زر الإضافة السريعة (Quick Add FAB)" : "Floating Quick Action Menu",
      description: language === "ar"
        ? "زر عائم في أسفل كل صفحة يتيح لك تنفيذ الإجراءات الرئيسية بلمسة واحدة دون الانتقال بين التبويبات."
        : "Ubiquitous floating button at the bottom of the screen allowing instant capture without tab hopping.",
      howToUse: language === "ar" ? [
        "اضغط على الزر الدائري (+) في الزاوية السفلية من أي صفحة.",
        "اختر ما تريد إضافته: مهمة جديدة، ملاحظة سريعة، موعد في الأجندة، أو بدء جلسة تركيز فورية.",
        "أدخل التفاصيل واضغط حفظ للإضافة الفورية."
      ] : [
        "Tap the floating (+) button at the bottom of any screen.",
        "Select your action: Add Task, Note, Event, or jump straight into a Focus Session.",
        "Type details and save instantly."
      ],
      tips: language === "ar" ? [
        "يمكنك إغلاق القائمة في أي لحظة بالضغط خارجها أو الضغط على زر (X)."
      ] : [
        "Dismiss the menu anytime by clicking outside or tapping (X)."
      ],
      linkPath: "/",
      linkLabel: language === "ar" ? "الصفحة الرئيسية" : "Home Screen",
    },
    {
      id: "pwa",
      icon: <Smartphone className="text-cyan-400" size={20} />,
      badge: language === "ar" ? "تطبيق هاتف وحاسوب" : "PWA Ready",
      title: language === "ar" ? "التثبيت والعمل بدون إنترنت (Offline & PWA)" : "Install as App & Offline Capabilities",
      description: language === "ar"
        ? "الموقع مجهز كـ Progressive Web App كامل، يمكنك تثبيته على هاتفك (Android/iOS) وحاسوبك والعمل به في أي مكان حتى في وضع الطيران."
        : "Fully featured Progressive Web App. Install it on your phone or PC and work seamlessly anywhere offline.",
      howToUse: language === "ar" ? [
        "على هواتف Android (Chrome): اضغط على زر القائمة (⋮) ثم اختر 'تثبيت التطبيق' أو 'Install App'.",
        "على هواتف iPhone (Safari): اضغط زر المشاركة (Share) ثم اختر 'إضافة إلى الصفحة الرئيسية' (Add to Home Screen).",
        "على الحواسيب (Chrome/Edge): اضغط على أيقونة التثبيت في شريط العنوان أعلى المتصفح.",
        "سيفتح التطبيق في نافذة مستقلة وسريعة كأي تطبيق أصيل في جهازك."
      ] : [
        "Android (Chrome): Tap browser menu (⋮) -> 'Install App'.",
        "iPhone (Safari): Tap Share button -> 'Add to Home Screen'.",
        "Desktop: Click the install icon in the browser address bar.",
        "Launches in a dedicated app window with fast offline cached startup."
      ],
      tips: language === "ar" ? [
        "جميع بياناتك تحفظ في هاتفك محلياً ولا تفقد عملك حتى لو انقطع اتصال الإنترنت."
      ] : [
        "All data is saved locally on your device via IndexedDB."
      ],
      linkPath: "/settings",
      linkLabel: language === "ar" ? "الإعدادات" : "Settings",
    },
    {
      id: "privacy",
      icon: <Database className="text-violet-400" size={20} />,
      badge: language === "ar" ? "الخصوصية والبيانات" : "Privacy First",
      title: language === "ar" ? "النسخ الاحتياطي والخصوصية (Backup & Privacy)" : "Local-First Privacy & Backup",
      description: language === "ar"
        ? "بياناتك ملكك وحدك 100%. لا خوادم تسجل نشاطك ولا إعلانات، مع ميزة التصدير والاستعادة بضغطة زر."
        : "100% private. No tracking servers, no ads. Export and restore all your workspace data anytime with single-file JSON.",
      howToUse: language === "ar" ? [
        "إنشاء نسخة احتياطية: اذهب إلى 'الإعدادات' -> 'إدارة البيانات' -> 'إنشاء نسخة احتياطية' لتنزيل ملف JSON يحتوي جميع بياناتك.",
        "استعادة البيانات: اضغط 'استعادة نسخة احتياطية' واختر ملف JSON السابق لاسترجاع كل بياناتك على أي جهاز آخر.",
        "مسح البيانات: خيار لمسح جميع البيانات والبدء من جديد عند الرغبة."
      ] : [
        "Backup: Head to 'Settings' -> 'Data Management' -> 'Export Backup' to download a complete JSON file.",
        "Restore: Click 'Import Backup' and upload your JSON backup to restore your workspace on any device.",
        "Clear Data: Reset all records anytime with one confirmed click."
      ],
      tips: language === "ar" ? [
        "يُنصح بأخذ نسخة احتياطية أسبوعية لضمان حفظ بياناتك في حال قمت بمسح بيانات المتصفح."
      ] : [
        "Take regular backups if you frequently clear browser cookies and cache."
      ],
      linkPath: "/settings",
      linkLabel: language === "ar" ? "إدارة البيانات" : "Manage Data",
    }
  ];

  return (
    <div className="p-4 flex flex-col gap-6 max-w-md mx-auto pb-28 animate-in fade-in duration-200">
      {/* Page Header */}
      <PageHeader
        title={t("helpTitle") || "دليل استخدام مساحة التركيز"}
        subtitle={t("helpSubtitle") || "شرح شامل ومفصل لجميع مزايا وأدوات الموقع وكيفية الاستفادة القصوى منها"}
      />

      {/* Hero Welcome Card */}
      <Card elevated className="bg-gradient-to-br from-primary/20 via-surface-elevated/90 to-surface border-primary/30 p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary font-bold text-sm">
          <Sparkles size={18} className="animate-pulse" />
          <span>{language === "ar" ? "مرحباً بك في مساحة عملك الذكية!" : "Welcome to your Focus Workspace!"}</span>
        </div>
        <p className="text-xs text-foreground/90 leading-relaxed">
          {language === "ar"
            ? "صُمم Focus Workspace ليكون ملاذك اليومي للإنتاجية العالية والتركيز العميق، حيث يجمع بين إدارة الوقت، والمهام الذكية، والمواعيد، وتدوين الأفكار في بيئة هادئة بدون إعلانات وبخصوصية كاملة."
            : "Focus Workspace is crafted to be your personal sanctuary for deep work and high productivity, combining time management, smart tasks, agenda, and thoughts in a serene, local-first environment."}
        </p>

        <div className="flex items-center gap-2 pt-1 flex-wrap text-[11px] text-muted font-medium">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={13} className="text-emerald-400" />
            {language === "ar" ? "يعمل بدون إنترنت" : "Offline Ready"}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <CheckCircle2 size={13} className="text-emerald-400" />
            {language === "ar" ? "خصوصية 100%" : "Local Storage"}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <CheckCircle2 size={13} className="text-emerald-400" />
            {language === "ar" ? "تطبيق PWA" : "Installable App"}
          </span>
        </div>
      </Card>

      {/* Suggested Daily Workflow */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 px-1">
          <Lightbulb size={15} className="text-amber-400" />
          {language === "ar" ? "خطة العمل اليومية المقترحة" : "Recommended Daily Workflow"}
        </h3>

        <Card className="flex flex-col gap-3 p-4 bg-surface/80 border-border/70">
          <div className="flex items-start gap-3 text-xs">
            <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0 text-[11px]">
              1
            </div>
            <div>
              <h4 className="font-bold text-foreground">
                {language === "ar" ? "خطط لمواعيدك ومهامك صباحاً" : "Morning: Set your agenda and tasks"}
              </h4>
              <p className="text-muted text-[11px] mt-0.5 leading-relaxed">
                {language === "ar"
                  ? "سجّل أهم 3 مهام لليوم ومواعيدك الهامة في الأجندة."
                  : "Pick your top 3 tasks for the day and check upcoming appointments."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-xs">
            <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0 text-[11px]">
              2
            </div>
            <div>
              <h4 className="font-bold text-foreground">
                {language === "ar" ? "انطلق في جلسات عمل عميق (25-50 دقيقة)" : "Deep Work: Start a Focus Session"}
              </h4>
              <p className="text-muted text-[11px] mt-0.5 leading-relaxed">
                {language === "ar"
                  ? "شغّل مؤقت التركيز مع صوت المطر الهادئ وتجنب التشتت حتى انتهاء الجلسة."
                  : "Start the Pomodoro timer with ambient rain and focus solely on one task."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-xs">
            <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0 text-[11px]">
              3
            </div>
            <div>
              <h4 className="font-bold text-foreground">
                {language === "ar" ? "دوّن أفكارك العابرة في الملاحظات" : "Capture: Jot down thoughts instantly"}
              </h4>
              <p className="text-muted text-[11px] mt-0.5 leading-relaxed">
                {language === "ar"
                  ? "بدلاً من تشتيت ذهنك، اكتب أي فكرة طارئة في الملاحظات اللاصقة وعد إليها لاحقاً."
                  : "Keep ideas in sticky notes so your working memory stays crystal clear."}
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Detailed Feature Guides (Accordion Cards) */}
      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 px-1">
          <Info size={15} className="text-primary" />
          {language === "ar" ? "دليل جميع المزايا والأدوات بالتفصيل" : "All Features & Tools in Detail"}
        </h3>

        <div className="flex flex-col gap-3">
          {features.map((feat) => {
            const isExpanded = expandedSection === feat.id;

            return (
              <Card
                key={feat.id}
                className="overflow-hidden border-border/70 hover:border-primary/40 transition-all bg-surface/90"
              >
                {/* Header (clickable to expand) */}
                <button
                  type="button"
                  onClick={() => setExpandedSection(isExpanded ? null : feat.id)}
                  className="w-full p-4 flex items-center justify-between text-start gap-3 hover:bg-surface-elevated/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-surface-elevated flex items-center justify-center shrink-0 border border-border/50">
                      {feat.icon}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-foreground truncate">
                          {feat.title}
                        </h4>
                        <Badge variant="primary" size="sm" className="text-[9px]">
                          {feat.badge}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted truncate mt-0.5">
                        {feat.description}
                      </p>
                    </div>
                  </div>

                  <div className={`p-1 text-muted transition-transform duration-200 shrink-0 ${isExpanded ? "rotate-180" : ""}`}>
                    <ChevronDown size={17} />
                  </div>
                </button>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div className="p-4 pt-1 border-t border-border/50 flex flex-col gap-4 animate-in fade-in duration-200 bg-surface-elevated/30">
                    <p className="text-xs text-foreground/90 leading-relaxed">
                      {feat.description}
                    </p>

                    {/* How to use */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[11px] font-bold text-primary tracking-wide">
                        {language === "ar" ? "طريقة الاستخدام:" : "How to use:"}
                      </span>
                      <ul className="flex flex-col gap-1.5 text-xs text-foreground/85">
                        {feat.howToUse.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[11px] leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tips */}
                    {feat.tips.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                          <Lightbulb size={12} />
                          {language === "ar" ? "نصيحة ذهبية:" : "Pro Tip:"}
                        </span>
                        {feat.tips.map((tip, idx) => (
                          <p key={idx} className="text-[11px] text-foreground/80 leading-relaxed">
                            {tip}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Quick navigation link */}
                    <div className="flex justify-end pt-1">
                      <Link href={feat.linkPath}>
                        <Button size="sm" variant="secondary" className="gap-1.5 text-xs font-bold">
                          <span>{feat.linkLabel}</span>
                          <ArrowIcon size={12} />
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Back to Home Action */}
      <div className="pt-2 flex justify-center">
        <Link href="/" className="w-full">
          <Button fullWidth variant="primary" size="md" className="gap-2 font-bold shadow-lg">
            <span>{language === "ar" ? "العودة إلى الشاشة الرئيسية" : "Back to Home"}</span>
            <ArrowIcon size={14} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
