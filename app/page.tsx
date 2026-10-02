"use client";

import { useState, useEffect } from "react";
import { requestNotificationPermission, sendLocalNotification, getNotificationPermission } from "../utils/notifications";
import Timer from "../components/Timer";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../lib/storage/db";
import { useSettings } from "../components/Providers";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { useFollowUps } from "../hooks/useFollowUps";
import { useNotes } from "../hooks/useNotes";
import NoteModal from "../components/NoteModal";
import TaskModal from "../components/TaskModal";
import { Note, FollowUp } from "../lib/storage/db";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { PageHeader } from "../components/ui/PageHeader";
import Link from "next/link";
import { getTaskSection, getLocalDateString } from "../lib/utils/taskDate";
import { 
  CheckSquare, 
  Calendar, 
  ArrowLeft, 
  ArrowRight,
  Clock, 
  MapPin, 
  Volume2, 
  VolumeX, 
  Lightbulb, 
  StickyNote, 
  Plus,
  Send,
  Bell
} from "lucide-react";
import { ambientSound } from "../utils/ambientSound";

export default function Home() {
  const { t, language } = useSettings();
  const { currentTitle, setTitle } = useTimerEngine();
  const { toggleFollowUp, addFollowUp, updateFollowUp, deleteFollowUp } = useFollowUps();
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [quickTaskText, setQuickTaskText] = useState("");
  const [quickNoteText, setQuickNoteText] = useState("");
  const [showNotifPrompt, setShowNotifPrompt] = useState(false);
  const [selectedNoteModal, setSelectedNoteModal] = useState<Note | null>(null);
  const [selectedTaskModal, setSelectedTaskModal] = useState<FollowUp | null>(null);

  const todayStr = getLocalDateString();
  const recentNotes = notes.slice(0, 2);

  // Fetch real data from Dexie
  const followUps = useLiveQuery(() => db.followUps.toArray()) || [];
  const todayTasks = followUps.filter(t => getTaskSection(t) === 'today' && !t.done);
  
  const appointments = useLiveQuery(() => 
    db.appointments.where('date').equals(todayStr).toArray()
  ) || [];

  useEffect(() => {
    const timer = setTimeout(() => {
      if (getNotificationPermission() === "default") {
        setShowNotifPrompt(true);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    setShowNotifPrompt(false);
    if (granted) {
      await sendLocalNotification(
        language === "ar" ? "تم تفعيل الإشعارات بنجاح 🔔" : "Notifications Enabled 🔔",
        language === "ar" ? "ستصلك الآن تنبيهات عند انتهاء المؤقت والمواعيد." : "You will now receive alerts for timers and appointments."
      );
    }
  };

  const toggleRainSound = () => {
    const active = ambientSound.toggle();
    setIsAudioPlaying(active);
  };

  const handleQuickAddTodayTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskText.trim()) return;
    await addFollowUp(quickTaskText.trim(), todayStr);
    setQuickTaskText("");
  };

  const handleQuickAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteText.trim()) return;
    await addNote(quickNoteText.trim(), "#1E212B");
    setQuickNoteText("");
  };

  const ArrowIcon = language === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="p-4 flex flex-col gap-5 max-w-md mx-auto pb-24">
      {/* 1. Header Bar with Avatar & Greeting */}
      <PageHeader showUserGreeting={true} />

      {/* Interactive Notification Permission Prompt */}
      {showNotifPrompt && (
        <aside 
          aria-label="Notification prompt"
          className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface-elevated/90 border border-primary/40 shadow-lg shadow-black/40 text-xs animate-in fade-in duration-300"
        >
          <div className="flex items-center gap-2.5 text-foreground min-w-0">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
              <Bell size={14} className="text-primary" />
            </div>
            <span className="text-[11px] text-muted leading-tight">
              {language === "ar" 
                ? "فعّل الإشعارات لتنبيهك عند اكتمال جلسات التركيز والمواعيد" 
                : "Enable notifications for timer completion & agenda alerts"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="px-2.5 py-1 bg-primary text-white rounded-lg font-bold text-[11px] hover:bg-primary/90 transition-colors shadow-sm"
            >
              {language === "ar" ? "تفعيل" : "Enable"}
            </button>
            <button
              type="button"
              onClick={() => setShowNotifPrompt(false)}
              className="text-muted hover:text-foreground text-xs p-1"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        </aside>
      )}

      {/* 2. Work Session & Focus Banner */}
      <Card elevated className="flex flex-col gap-3.5 bg-gradient-to-br from-surface to-surface-elevated/90 border-border/80">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <Badge variant="primary" size="sm">
              مساحة العمل الرئيسة 💻
            </Badge>
            <Badge variant="danger" size="sm" className="animate-pulse">
              وضع الإنتاجية الفائقة 🔴
            </Badge>
          </div>

          {/* Ambient Rain Sound Toggle */}
          <button
            onClick={toggleRainSound}
            type="button"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
              isAudioPlaying 
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30 shadow-[0_0_10px_rgba(56,189,248,0.2)]' 
                : 'bg-surface-elevated/80 text-muted hover:text-foreground border border-border/60'
            }`}
            title="تشغيل صوت المطر الخافت لزيادة التركيز"
          >
            {isAudioPlaying ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="text-[11px]">صوت المطر 🌧️</span>
          </button>
        </div>

        {/* Current Focus Goal Input */}
        <div className="flex flex-col gap-1 bg-surface-elevated/60 border border-border/40 rounded-xl p-3">
          <span className="text-[10px] text-muted font-semibold uppercase tracking-wider">
            جلسة العمل العميق (Deep Work)
          </span>
          <input
            type="text"
            value={currentTitle}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="التركيز: إنجاز المهام البرمجية والأكاديمية..."
            className="w-full bg-transparent text-sm font-semibold text-foreground focus:outline-none placeholder:text-muted/70"
          />
        </div>
      </Card>
      
      {/* 3. Timer Section */}
      <Timer />

      {/* 4. Mental Rhythm Tip Card (قاعدة الإيقاع الذهني) */}
      <Card className="flex items-start gap-3 bg-amber-500/10 border-amber-500/20 p-3.5 rounded-2xl">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
          <Lightbulb size={17} />
        </div>
        <div className="flex flex-col">
          <h4 className="text-xs font-bold text-amber-300 mb-0.5">
            قاعدة الإيقاع الذهني
          </h4>
          <p className="text-[11px] text-amber-200/80 leading-relaxed">
            قسم جلسات التركيز إلى فترات 25 دقيقة مع استراحة 5 دقائق لزيادة الاستيعاب ومنع الإرهاق الذهني.
          </p>
        </div>
      </Card>

      {/* 5. Today's Important Tasks Preview */}
      <section className="flex flex-col gap-2.5">
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <CheckSquare size={15} className="text-primary" /> {t("taskToday")}
            </h3>
            <Badge variant="default" size="sm">
              {todayTasks.length} {t("navTasks")}
            </Badge>
          </div>
          <Link href="/tasks" className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1">
            <span>{language === "ar" ? "عرض الكل" : "View All"}</span>
            <ArrowIcon size={12} />
          </Link>
        </div>
        
        <Card className="flex flex-col gap-1.5 p-2 bg-surface/80 border-border/70">
          {todayTasks.slice(0, 3).map(task => (
            <div 
              key={task.id} 
              role="button"
              tabIndex={0}
              onClick={() => setSelectedTaskModal(task)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedTaskModal(task);
                }
              }}
              className="flex justify-between items-center p-2.5 rounded-xl bg-surface-elevated/40 hover:bg-surface-elevated transition-colors border border-border/30 cursor-pointer select-none group"
              title={t("viewTask") || "عرض وتعديل المهمة"}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <div 
                  className="w-4 h-4 shrink-0 flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input 
                    type="checkbox" 
                    checked={task.done}
                    onChange={() => task.id && toggleFollowUp(task.id, task.done)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 cursor-pointer accent-primary"
                    aria-label={task.text}
                  />
                </div>
                <span className={`text-xs font-medium truncate ${task.done ? 'line-through text-muted' : 'text-foreground'}`}>
                  {task.text}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  {t("editTask") || "تعديل"}
                </span>
                <Badge variant="primary" size="sm">مهم</Badge>
              </div>
            </div>
          ))}

          {todayTasks.length === 0 && (
            <div className="p-3 text-center text-xs text-muted">
              {t("noTasks") || "لا توجد مهام متبقية لليوم، عمل رائع!"}
            </div>
          )}

          {/* Quick inline task addition */}
          <form onSubmit={handleQuickAddTodayTask} className="flex items-center gap-2 pt-1 mt-1 border-t border-border/40 px-1">
            <input
              type="text"
              value={quickTaskText}
              onChange={(e) => setQuickTaskText(e.target.value)}
              placeholder="+ إضافة مهمة جديدة اليوم..."
              className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted focus:outline-none py-1.5"
            />
            {quickTaskText.trim() && (
              <button
                type="submit"
                className="w-6 h-6 rounded-lg bg-primary text-primary-foreground flex items-center justify-center transition-transform active:scale-95"
              >
                <Plus size={14} />
              </button>
            )}
          </form>
        </Card>
      </section>

      {/* 6. Upcoming Agenda Preview */}
      <section className="flex flex-col gap-2.5">
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Calendar size={15} className="text-emerald-400" /> {t("navAgenda")}
            </h3>
            <Badge variant="success" size="sm">
              {appointments.length} {t("today")}
            </Badge>
          </div>
          <Link href="/agenda" className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1">
            <span>{language === "ar" ? "عرض الكل" : "View All"}</span>
            <ArrowIcon size={12} />
          </Link>
        </div>
        
        <Card className="flex flex-col gap-2 p-3 bg-surface/80 border-border/70">
          {appointments.slice(0, 2).map(apt => (
            <div 
              key={apt.id} 
              className="flex flex-col gap-1.5 p-3 rounded-xl bg-surface-elevated/40 hover:bg-surface-elevated transition-colors border border-border/40"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-foreground">{apt.title}</span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  {apt.time}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted">
                {apt.location && (
                  <span className="flex items-center gap-1 truncate">
                    <MapPin size={11} className="text-muted shrink-0" />
                    {apt.location}
                  </span>
                )}
                {apt.alertBefore ? (
                  <span className="flex items-center gap-1 text-amber-400 font-medium">
                    <Clock size={11} />
                    قبل {apt.alertBefore} دقيقة
                  </span>
                ) : null}
              </div>
            </div>
          ))}

          {appointments.length === 0 && (
            <div className="p-3 text-center text-xs text-muted">
              {t("agendaEmpty") || "لا توجد مواعيد مجدولة اليوم"}
            </div>
          )}
        </Card>
      </section>

      {/* 7. Quick Notes Card (مذكرة التفكير السريعة) */}
      <section className="flex flex-col gap-2.5 pb-6">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <StickyNote size={15} className="text-amber-400" /> {language === "ar" ? "مذكرة التفكير السريعة" : "Quick Thoughts"}
          </h3>
          <Link href="/notes" className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1">
            <span>{language === "ar" ? "الملاحظات" : "Notes"}</span>
            <ArrowIcon size={12} />
          </Link>
        </div>

        <Card className="flex flex-col gap-2 p-3 bg-surface/80 border-border/70">
          <form onSubmit={handleQuickAddNote} className="flex flex-col gap-2">
            <textarea
              rows={2}
              value={quickNoteText}
              onChange={(e) => setQuickNoteText(e.target.value)}
              placeholder="اكتب فكرة عابرة أو ملاحظة لجلسة التركيز الحالية..."
              className="w-full bg-surface-elevated/60 border border-border/40 rounded-xl p-2.5 text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-primary/50 resize-none transition-colors"
            />
            {quickNoteText.trim() && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
                >
                  <Send size={12} />
                  <span>{t("save")}</span>
                </button>
              </div>
            )}
          </form>

          {/* Quick preview of recent notes */}
          {recentNotes.length > 0 && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40">
              {recentNotes.map((note) => (
                <div
                  key={note.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedNoteModal(note)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedNoteModal(note);
                    }
                  }}
                  className="p-2.5 rounded-xl border border-border/50 hover:border-primary/60 transition-all cursor-pointer flex flex-col justify-between min-h-[75px] shadow-sm select-none"
                  style={{ backgroundColor: note.color || "#1E212B" }}
                  title={t("viewNote") || "عرض وتعديل الملاحظة"}
                >
                  <p className="text-[11px] text-foreground/90 line-clamp-2 leading-relaxed">
                    {note.content}
                  </p>
                  <div className="flex items-center justify-between text-[9px] text-muted/80 font-mono mt-1 pt-1 border-t border-white/5">
                    <span>
                      {new Date(note.updatedAt || note.createdAt).toLocaleDateString(language === "ar" ? "ar-DZ" : "en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="text-primary hover:underline">{t("editNote") || "تعديل"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* Note View & Edit Modal on Home */}
      <NoteModal
        note={selectedNoteModal}
        isOpen={!!selectedNoteModal}
        onClose={() => setSelectedNoteModal(null)}
        onSave={updateNote}
        onDelete={deleteNote}
      />

      {/* Task View & Edit Modal on Home */}
      <TaskModal
        task={selectedTaskModal}
        isOpen={!!selectedTaskModal}
        onClose={() => setSelectedTaskModal(null)}
        onSave={updateFollowUp}
        onDelete={deleteFollowUp}
        onToggle={toggleFollowUp}
      />
    </div>
  );
}
