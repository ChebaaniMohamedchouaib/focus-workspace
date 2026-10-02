"use client";

import { useSettings } from "../../components/Providers";
import { Language } from "../../lib/i18n";
import { useState, useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../lib/storage/db";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { PageHeader } from "../../components/ui/PageHeader";
import { 
  User, 
  Sun, 
  Moon, 
  Globe, 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  Clock, 
  Bell, 
  Sparkles,
  Save,
  HelpCircle,
  ArrowLeft,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

import { 
  getNotificationPermission, 
  requestNotificationPermission, 
  sendLocalNotification, 
  NotificationPermissionStatus 
} from "../../utils/notifications";
import { useEffect } from "react";

export default function SettingsPage() {
  const { t, theme, setTheme, language, setLanguage } = useSettings();
  
  const usernameSetting = useLiveQuery(() => db.settings.get('username'));
  const username = usernameSetting?.value || "";
  const [customName, setCustomName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayedName = customName !== null ? customName : username;

  // Notification states
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermissionStatus>("default");
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPermissionStatus(getNotificationPermission());
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    const updatedStatus = getNotificationPermission();
    setPermissionStatus(updatedStatus);
    if (granted) {
      await sendLocalNotification(
        language === "ar" ? "تم تفعيل الإشعارات بنجاح 🔔" : "Notifications Enabled 🔔",
        language === "ar" ? "ستصلك التنبيهات مع نغمة صوتية عند انتهاء المؤقت والمواعيد." : "You will receive alerts with sound chimes for timers and agenda."
      );
    }
  };

  const handleTestNotification = async () => {
    await sendLocalNotification(
      language === "ar" ? "🔔 إشعار تجريبي من Focus Workspace" : "🔔 Test Notification from Focus Workspace",
      language === "ar" ? "النظام الصوتي والتنبيهات تعمل بنجاح وبأعلى كفاءة!" : "Sound chime and notifications are working properly!"
    );
    setTestSent(true);
    setTimeout(() => setTestSent(false), 4000);
  };

  // Focus & notification toggles (stored in Dexie settings)
  const lectureAlertSetting = useLiveQuery(() => db.settings.get('lectureAlertEnabled'));
  const isLectureAlertEnabled = lectureAlertSetting ? lectureAlertSetting.value : true;

  const summaryAlertSetting = useLiveQuery(() => db.settings.get('dailySummaryEnabled'));
  const isDailySummaryEnabled = summaryAlertSetting ? summaryAlertSetting.value : true;

  const handleSaveName = async () => {
    const trimmed = displayedName.trim();
    if (trimmed) {
      await db.settings.put({ key: 'username', value: trimmed });
    } else {
      await db.settings.delete('username');
    }
    setCustomName(null);
  };

  const toggleLectureAlert = async () => {
    await db.settings.put({ key: 'lectureAlertEnabled', value: !isLectureAlertEnabled });
  };

  const toggleDailySummary = async () => {
    await db.settings.put({ key: 'dailySummaryEnabled', value: !isDailySummaryEnabled });
  };

  const handleExport = async () => {
    try {
      const data = {
        appointments: await db.appointments.toArray(),
        notes: await db.notes.toArray(),
        tasks: await db.followUps.toArray(),
        history: await db.history.toArray(),
        settings: await db.settings.toArray(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `focus-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert(t("backupSuccess"));
    } catch (e) {
      console.error(e);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.appointments) await db.appointments.bulkPut(data.appointments);
        if (data.notes) await db.notes.bulkPut(data.notes);
        if (data.tasks) await db.followUps.bulkPut(data.tasks);
        if (data.history) await db.history.bulkPut(data.history);
        if (data.settings) await db.settings.bulkPut(data.settings);
        
        alert(t("restoreSuccess"));
        window.location.reload();
      } catch {
        alert(t("restoreFailed"));
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClearData = async () => {
    if (confirm(t("confirmClearData"))) {
      await Promise.all([
        db.appointments.clear(),
        db.notes.clear(),
        db.followUps.clear(),
        db.history.clear(),
        db.settings.clear()
      ]);
      window.location.reload();
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "م.ش";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2);
    return `${parts[0][0]}.${parts[1][0]}`;
  };

  return (
    <div className="p-4 flex flex-col gap-5 max-w-md mx-auto pb-28">
      {/* 1. Page Header */}
      <PageHeader 
        title={t("settingsTitle") || "الإعدادات"} 
        subtitle="التخصيص ومزامنة مساحة العمل الشخصية"
        badge={<Badge variant="primary" size="sm">v2.4.0</Badge>}
      />

      {/* 2. Profile Card (like Image 2 Right) */}
      <Card elevated className="flex items-center gap-4 bg-surface/90 border-border/80 p-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-surface-elevated border-2 border-primary/40 flex items-center justify-center text-base font-extrabold text-foreground shadow-md shrink-0">
          {getInitials(username)}
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-extrabold text-foreground truncate">
              {username || "محمد شعيب"}
            </h2>
            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold flex items-center gap-0.5 shrink-0">
              <Sparkles size={10} /> PRO
            </span>
          </div>
          <span className="text-[11px] text-muted truncate mt-0.5">
            طالب جامعي / مستقل 💻
          </span>
        </div>
      </Card>

      {/* 3. General Preferences */}
      <Card className="flex flex-col gap-4 bg-surface/80 border-border/70 p-4">
        {/* Username Setting */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-foreground flex items-center gap-2">
            <User size={14} className="text-primary" /> {t("username")}
          </label>
          <div className="flex gap-2">
            <Input 
              type="text" 
              value={displayedName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={t("typeYourName")}
              fullWidth
            />
            <Button onClick={handleSaveName} variant="primary" size="sm" className="font-bold">
              <Save size={13} />
              <span>{t("save")}</span>
            </Button>
          </div>
        </div>

        <hr className="border-border/50" />

        {/* Theme Setting */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-foreground flex items-center gap-2">
            {theme === 'light' ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-primary" />} {t("theme")}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button 
              type="button"
              onClick={() => setTheme('dark')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                theme === 'dark' 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'bg-surface-elevated/70 border border-border/60 text-muted hover:text-foreground'
              }`}
            >
              <Moon size={14} /> {t("themeDark")} 🌙
            </button>
            <button 
              type="button"
              onClick={() => setTheme('light')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                theme === 'light' 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'bg-surface-elevated/70 border border-border/60 text-muted hover:text-foreground'
              }`}
            >
              <Sun size={14} /> {t("themeLight")} ☀️
            </button>
          </div>
        </div>

        <hr className="border-border/50" />

        {/* Language Setting */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-foreground flex items-center gap-2">
            <Globe size={14} className="text-primary" /> {t("language")}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {([
              { code: 'ar', label: 'العربية (RTL)' },
              { code: 'en', label: 'English (EN)' },
              { code: 'fr', label: 'Français (FR)' }
            ] as { code: Language; label: string }[]).map((lang) => (
              <button 
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold text-center transition-all ${
                  language === lang.code 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'bg-surface-elevated/70 border border-border/60 text-muted hover:text-foreground'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* 4. Productivity & Timer Preferences */}
      <Card className="flex flex-col gap-3.5 bg-surface/80 border-border/70 p-4">
        <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
          <Clock size={15} className="text-primary" />
          <span>إعدادات مؤقت التركيز (Pomodoro)</span>
        </h3>
        
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-surface-elevated/60 border border-border/40 rounded-xl p-2.5">
            <span className="text-[10px] text-muted block mb-0.5">جلسة التركيز</span>
            <span className="text-xs font-bold text-foreground font-mono">25 د</span>
          </div>
          <div className="bg-surface-elevated/60 border border-border/40 rounded-xl p-2.5">
            <span className="text-[10px] text-muted block mb-0.5">راحة قصيرة</span>
            <span className="text-xs font-bold text-foreground font-mono">5 د</span>
          </div>
          <div className="bg-surface-elevated/60 border border-border/40 rounded-xl p-2.5">
            <span className="text-[10px] text-muted block mb-0.5">راحة طويلة</span>
            <span className="text-xs font-bold text-foreground font-mono">15 د</span>
          </div>
        </div>
      </Card>

      {/* 5. Notifications & Reminders */}
      <Card className="flex flex-col gap-3.5 bg-surface/80 border-border/70 p-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
            <Bell size={15} className="text-amber-400" />
            <span>{language === 'ar' ? 'الإشعارات والتنبيهات' : 'Notifications & Alerts'}</span>
          </h3>
          {permissionStatus === 'granted' ? (
            <Badge variant="success" size="sm">
              {language === 'ar' ? 'مفعلة ✓' : 'Enabled ✓'}
            </Badge>
          ) : permissionStatus === 'denied' ? (
            <Badge variant="danger" size="sm">
              {language === 'ar' ? 'محظورة ✕' : 'Blocked ✕'}
            </Badge>
          ) : (
            <Badge variant="warning" size="sm">
              {language === 'ar' ? 'غير مفعلة' : 'Not Enabled'}
            </Badge>
          )}
        </div>

        {/* Permission Action or Block Warning */}
        {permissionStatus !== 'granted' && (
          <div className="flex flex-col gap-2 bg-surface-elevated/80 border border-border/60 rounded-xl p-3">
            {permissionStatus === 'denied' ? (
              <p className="text-[11px] text-amber-400/90 leading-relaxed">
                {language === 'ar' 
                  ? '⚠️ الإشعارات محظورة في إعدادات المتصفح لهذا الموقع. لتفعيلها: انقر على رمز القفل 🔒 بجانب عنوان الموقع في المتصفح، ثم اسمح بالإشعارات (Notifications: Allow)، ثم أعد تحميل الصفحة.' 
                  : '⚠️ Notifications are blocked in browser settings. Click the lock icon 🔒 in the address bar and allow Notifications.'}
              </p>
            ) : (
              <>
                <p className="text-[11px] text-muted leading-relaxed">
                  {language === 'ar'
                    ? 'يتطلب المتصفح موافقتك الصريحة لتلقي تنبيهات عند اكتمال جلسات التركيز وتذكيرات المواعيد.'
                    : 'The browser requires your explicit permission to send focus session & agenda alerts.'}
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleRequestPermission}
                  className="w-full flex items-center justify-center gap-2 py-2"
                >
                  <Bell size={14} />
                  <span>{language === 'ar' ? 'تفعيل إشعارات المتصفح الآن' : 'Enable Browser Notifications'}</span>
                </Button>
              </>
            )}
          </div>
        )}

        {/* Test Notification Trigger */}
        <div className="pt-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleTestNotification}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs border border-border/80"
          >
            <Sparkles size={14} className="text-primary" />
            <span>
              {testSent 
                ? (language === 'ar' ? '✓ تم إرسال الإشعار والتنبيه الصوتي بنجاح!' : '✓ Notification & Chime Sent!')
                : (language === 'ar' ? 'تجربة إرسال إشعار فوري 🔔' : 'Send Test Notification 🔔')}
            </span>
          </Button>
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-border/40">
          <div className="flex justify-between items-center">
            <span className="text-xs text-foreground font-medium">
              {language === 'ar' ? 'تنبيه صوتي ومرئي قبل المواعيد (15 دقيقة)' : 'Alert before appointments (15 min)'}
            </span>
            <button
              type="button"
              onClick={toggleLectureAlert}
              className={`w-10 h-6 rounded-full transition-colors relative ${
                isLectureAlertEnabled ? 'bg-primary' : 'bg-surface-elevated border border-border'
              }`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                isLectureAlertEnabled 
                  ? (language === 'ar' ? 'right-5' : 'left-5') 
                  : (language === 'ar' ? 'right-1' : 'left-1')
              }`} />
            </button>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-foreground font-medium">
              {language === 'ar' ? 'ملخص إنجاز المهام اليومية (21:00)' : 'Daily task summary (21:00)'}
            </span>
            <button
              type="button"
              onClick={toggleDailySummary}
              className={`w-10 h-6 rounded-full transition-colors relative ${
                isDailySummaryEnabled ? 'bg-primary' : 'bg-surface-elevated border border-border'
              }`}
            >
              <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                isDailySummaryEnabled 
                  ? (language === 'ar' ? 'right-5' : 'left-5') 
                  : (language === 'ar' ? 'right-1' : 'left-1')
              }`} />
            </button>
          </div>
        </div>
      </Card>

      {/* 5. User Guide & Help */}
      <Card elevated className="flex flex-col gap-3 bg-gradient-to-br from-surface to-surface-elevated/90 border-primary/30 p-4 shadow-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
              <HelpCircle size={19} />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-foreground">
                {t("helpTitle") || "دليل استخدام Focus Workspace"}
              </h3>
              <p className="text-[11px] text-muted truncate mt-0.5">
                {language === "ar" ? "شرح مفصل لجميع المزايا وكيفية استخدامها" : "Comprehensive guide to all features and tools"}
              </p>
            </div>
          </div>
          <Link href="/help" className="shrink-0">
            <Button size="sm" variant="secondary" className="gap-1.5 text-xs font-bold">
              <span>{language === "ar" ? "فتح الدليل" : "Open Guide"}</span>
              {language === "ar" ? <ArrowLeft size={12} /> : <ArrowRight size={12} />}
            </Button>
          </Link>
        </div>
      </Card>

      {/* 6. Data Management */}
      <Card className="flex flex-col gap-3.5 bg-surface/80 border-border/70 p-4">
        <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
          <Database size={15} className="text-primary" /> {t("dataManagementTitle")}
        </h3>
        
        <div className="flex flex-col gap-2.5">
          <Button onClick={handleExport} variant="secondary" className="gap-2 justify-start text-xs font-bold">
            <Download size={15} className="text-primary" /> {t("exportBackup")}
          </Button>
          
          <input 
            type="file" 
            accept=".json"
            ref={fileInputRef}
            onChange={handleImport}
            className="hidden"
          />
          <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="gap-2 justify-start text-xs font-bold">
            <Upload size={15} /> {t("importBackup")}
          </Button>
          
          <div className="pt-2 mt-1 border-t border-border/50">
            <Button onClick={handleClearData} variant="danger" fullWidth className="gap-2 text-xs font-bold">
              <Trash2 size={15} /> {t("clearAllData")}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
