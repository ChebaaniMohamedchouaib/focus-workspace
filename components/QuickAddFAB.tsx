"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSettings } from "./Providers";
import { useFollowUps } from "../hooks/useFollowUps";
import { useNotes } from "../hooks/useNotes";
import { useAppointments } from "../hooks/useAppointments";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { getLocalDateString } from "../lib/utils/taskDate";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Plus, CheckSquare, StickyNote, Calendar, Target, X } from "lucide-react";

type QuickAddType = "task" | "note" | "agenda" | "focus" | null;

export default function QuickAddFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeType, setActiveType] = useState<QuickAddType>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const { t, language } = useSettings();
  const router = useRouter();
  const pathname = usePathname();

  const { addFollowUp } = useFollowUps();
  const { addNote } = useNotes();
  const { addAppointment } = useAppointments();
  const { start, setDuration } = useTimerEngine();

  const [taskContent, setTaskContent] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [agendaTitle, setAgendaTitle] = useState("");
  const [agendaTime, setAgendaTime] = useState("12:00");
  const [agendaLocation, setAgendaLocation] = useState("");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
    setActiveType(null);
    setTaskContent("");
    setNoteContent("");
    setAgendaTitle("");
    setAgendaTime("12:00");
    setAgendaLocation("");
  }

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskContent.trim()) return;
    await addFollowUp(taskContent.trim(), getLocalDateString());
    closeMenu();
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    await addNote(noteContent.trim(), "#1E212B");
    closeMenu();
  };

  const handleAgendaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaTitle.trim() || !agendaTime.trim()) return;
    await addAppointment(agendaTitle.trim(), getLocalDateString(), agendaTime, agendaLocation.trim(), 15);
    closeMenu();
  };

  const startFocus = (minutes: number) => {
    setDuration(minutes * 60);
    start();
    closeMenu();
    if (pathname !== "/") {
      router.push("/");
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 pointer-events-none z-[60] flex justify-center">
      <div className="max-w-md w-full relative h-0">
        <div 
          className="absolute pointer-events-auto"
          style={{ 
            bottom: "calc(5.2rem + env(safe-area-inset-bottom, 0px))", 
            [language === 'ar' ? 'left' : 'right']: "1.25rem" 
          }}
          ref={menuRef}
        >
          {isOpen && (
            <div 
              className="absolute bottom-16 mb-2 flex flex-col gap-2 w-72 drop-shadow-2xl"
              style={{ 
                [language === 'ar' ? 'left' : 'right']: 0, 
                animation: 'fadeInUp 0.2s ease-out' 
              }}
            >
              <style>{`
                @keyframes fadeInUp {
                  from { opacity: 0; transform: translateY(8px) scale(0.96); }
                  to { opacity: 1; transform: translateY(0) scale(1); }
                }
              `}</style>

              {!activeType && (
                <Card className="flex flex-col gap-1 w-full bg-surface-elevated/95 backdrop-blur-xl shadow-2xl p-2 rounded-2xl border-border/80">
                  <button 
                    onClick={() => setActiveType("task")} 
                    className="flex items-center gap-3 w-full p-2.5 hover:bg-surface rounded-xl transition-colors text-xs font-bold text-foreground"
                  >
                    <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center text-primary">
                      <CheckSquare size={16} />
                    </div>
                    <span>{t("quickAddTask")}</span>
                  </button>

                  <button 
                    onClick={() => setActiveType("note")} 
                    className="flex items-center gap-3 w-full p-2.5 hover:bg-surface rounded-xl transition-colors text-xs font-bold text-foreground"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400">
                      <StickyNote size={16} />
                    </div>
                    <span>{t("quickAddNote")}</span>
                  </button>

                  <button 
                    onClick={() => setActiveType("agenda")} 
                    className="flex items-center gap-3 w-full p-2.5 hover:bg-surface rounded-xl transition-colors text-xs font-bold text-foreground"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400">
                      <Calendar size={16} />
                    </div>
                    <span>{t("quickAddAgenda")}</span>
                  </button>

                  <button 
                    onClick={() => setActiveType("focus")} 
                    className="flex items-center gap-3 w-full p-2.5 hover:bg-surface rounded-xl transition-colors text-xs font-bold text-foreground"
                  >
                    <div className="w-7 h-7 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-400">
                      <Target size={16} />
                    </div>
                    <span>{t("quickAddFocus")}</span>
                  </button>
                </Card>
              )}

              {activeType === "task" && (
                <Card className="flex flex-col gap-3 w-full bg-surface-elevated/95 backdrop-blur-xl shadow-2xl p-4 rounded-2xl border-border/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <CheckSquare size={15} className="text-primary" /> {t("quickAddTask")}
                    </span>
                    <button onClick={() => setActiveType(null)} className="text-muted hover:text-foreground">
                      <X size={15}/>
                    </button>
                  </div>
                  <form onSubmit={handleTaskSubmit} className="flex flex-col gap-2.5">
                    <Input 
                      autoFocus 
                      value={taskContent} 
                      onChange={e => setTaskContent(e.target.value)} 
                      placeholder={t("addTask")} 
                      fullWidth 
                    />
                    <Button type="submit" size="sm" disabled={!taskContent.trim()} fullWidth className="font-bold">
                      {t("add")}
                    </Button>
                  </form>
                </Card>
              )}

              {activeType === "note" && (
                <Card className="flex flex-col gap-3 w-full bg-surface-elevated/95 backdrop-blur-xl shadow-2xl p-4 rounded-2xl border-border/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <StickyNote size={15} className="text-amber-400" /> {t("quickAddNote")}
                    </span>
                    <button onClick={() => setActiveType(null)} className="text-muted hover:text-foreground">
                      <X size={15}/>
                    </button>
                  </div>
                  <form onSubmit={handleNoteSubmit} className="flex flex-col gap-2.5">
                    <textarea 
                      autoFocus 
                      value={noteContent} 
                      onChange={e => setNoteContent(e.target.value)} 
                      placeholder={t("writeNote")} 
                      rows={3} 
                      className="bg-input border border-border rounded-xl p-2.5 text-xs text-foreground focus:outline-none focus:border-primary w-full resize-none placeholder:text-muted" 
                    />
                    <Button type="submit" size="sm" disabled={!noteContent.trim()} fullWidth className="font-bold">
                      {t("add")}
                    </Button>
                  </form>
                </Card>
              )}

              {activeType === "agenda" && (
                <Card className="flex flex-col gap-3 w-full bg-surface-elevated/95 backdrop-blur-xl shadow-2xl p-4 rounded-2xl border-border/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Calendar size={15} className="text-emerald-400" /> {t("quickAddAgenda")}
                    </span>
                    <button onClick={() => setActiveType(null)} className="text-muted hover:text-foreground">
                      <X size={15}/>
                    </button>
                  </div>
                  <form onSubmit={handleAgendaSubmit} className="flex flex-col gap-2.5">
                    <Input 
                      autoFocus 
                      value={agendaTitle} 
                      onChange={e => setAgendaTitle(e.target.value)} 
                      placeholder={t("addAppointment")} 
                      fullWidth 
                    />
                    <div className="flex gap-2">
                       <Input type="time" value={agendaTime} onChange={e => setAgendaTime(e.target.value)} className="flex-1 font-mono text-xs" />
                       <Input type="text" value={agendaLocation} onChange={e => setAgendaLocation(e.target.value)} placeholder={t("location")} className="flex-1 text-xs" />
                    </div>
                    <Button type="submit" size="sm" disabled={!agendaTitle.trim()} fullWidth className="font-bold">
                      {t("add")}
                    </Button>
                  </form>
                </Card>
              )}

              {activeType === "focus" && (
                <Card className="flex flex-col gap-3 w-full bg-surface-elevated/95 backdrop-blur-xl shadow-2xl p-4 rounded-2xl border-border/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Target size={15} className="text-rose-400" /> {t("quickAddFocus")}
                    </span>
                    <button onClick={() => setActiveType(null)} className="text-muted hover:text-foreground">
                      <X size={15}/>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[15, 25, 45, 60].map(mins => (
                       <Button 
                        key={mins} 
                        variant="secondary" 
                        size="sm"
                        className="font-bold text-xs"
                        onClick={() => startFocus(mins)}
                       >
                         {mins} دقيقة
                       </Button>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Floating Action Button */}
          <button
            onClick={() => {
              if (isOpen) closeMenu();
              else setIsOpen(true);
            }}
            aria-label={t("quickAdd")}
            className={`w-13 h-13 rounded-2xl shadow-[0_4px_20px_rgba(46,131,226,0.45)] bg-primary text-primary-foreground flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-primary/40 ${
              isOpen ? 'rotate-45 bg-surface-elevated text-foreground border border-border shadow-md' : 'rotate-0'
            }`}
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
