"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSettings } from "./Providers";
import { useFollowUps } from "../hooks/useFollowUps";
import { useNotes } from "../hooks/useNotes";
import { useAppointments } from "../hooks/useAppointments";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { getLocalDateString } from "../lib/utils/taskDate";

type QuickAddType = "task" | "note" | "agenda" | "focus" | null;

export default function QuickAddFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeType, setActiveType] = useState<QuickAddType>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { t, language } = useSettings();
  const router = useRouter();
  const pathname = usePathname();

  // Hooks
  const { addFollowUp } = useFollowUps();
  const { addNote } = useNotes();
  const { addAppointment } = useAppointments();
  const { setDuration, start } = useTimerEngine();

  // Form States
  const [taskContent, setTaskContent] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [agendaTitle, setAgendaTitle] = useState("");
  const [agendaTime, setAgendaTime] = useState("");
  const [agendaLocation, setAgendaLocation] = useState("");

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveType(null);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Close when navigating
  useEffect(() => {
    setIsOpen(false);
    setActiveType(null);
  }, [pathname]);

  const resetForms = () => {
    setTaskContent("");
    setNoteContent("");
    setAgendaTitle("");
    setAgendaTime("");
    setAgendaLocation("");
  };

  const closeMenu = () => {
    setIsOpen(false);
    setActiveType(null);
    resetForms();
  };

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskContent.trim()) return;
    await addFollowUp(taskContent, getLocalDateString()); // Default to today
    closeMenu();
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    await addNote(noteContent, "#1a1a1a"); // Default color
    closeMenu();
  };

  const handleAgendaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaTitle.trim() || !agendaTime.trim()) return;
    await addAppointment(agendaTitle, getLocalDateString(), agendaTime, agendaLocation, 0);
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
    <div 
      className="fixed z-[60]" 
      style={{ 
        bottom: "calc(4.5rem + env(safe-area-inset-bottom))", 
        [language === 'ar' ? 'left' : 'right']: "1.25rem" 
      }}
      ref={menuRef}
    >
      {/* Menu Options & Forms */}
      {isOpen && (
        <div className="absolute bottom-16 mb-2 flex flex-col gap-2 w-64 items-end shadow-2xl rounded-3xl animate-bounce-short"
             style={{ [language === 'ar' ? 'left' : 'right']: 0, animation: 'fadeInUp 0.2s ease-out' }}>
          
          <style>{`
            @keyframes fadeInUp {
              from { opacity: 0; transform: translateY(10px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          {!activeType && (
            <div className="bg-card border border-border rounded-2xl p-2 flex flex-col gap-1 w-full backdrop-blur-xl">
              <button onClick={() => setActiveType("task")} className="flex items-center gap-3 w-full p-3 hover:bg-input rounded-xl transition-colors text-sm font-semibold">
                <span className="text-xl">✅</span> {t("quickAddTask")}
              </button>
              <button onClick={() => setActiveType("note")} className="flex items-center gap-3 w-full p-3 hover:bg-input rounded-xl transition-colors text-sm font-semibold">
                <span className="text-xl">📝</span> {t("quickAddNote")}
              </button>
              <button onClick={() => setActiveType("agenda")} className="flex items-center gap-3 w-full p-3 hover:bg-input rounded-xl transition-colors text-sm font-semibold">
                <span className="text-xl">📅</span> {t("quickAddAgenda")}
              </button>
              <button onClick={() => setActiveType("focus")} className="flex items-center gap-3 w-full p-3 hover:bg-input rounded-xl transition-colors text-sm font-semibold">
                <span className="text-xl">🎯</span> {t("quickAddFocus")}
              </button>
            </div>
          )}

          {activeType === "task" && (
            <form onSubmit={handleTaskSubmit} className="bg-card border border-border rounded-2xl p-4 w-full flex flex-col gap-3 shadow-xl">
              <h4 className="text-sm font-bold flex items-center gap-2">✅ {t("quickAddTask")}</h4>
              <input type="text" autoFocus value={taskContent} onChange={e => setTaskContent(e.target.value)} placeholder={t("addTask")} className="bg-input border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary w-full" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setActiveType(null)} className="flex-1 py-2 text-xs font-semibold bg-input rounded-xl hover:bg-border transition-colors">{t("quickAddCancel")}</button>
                <button type="submit" disabled={!taskContent.trim()} className="flex-1 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl disabled:opacity-50 transition-opacity">{t("add")}</button>
              </div>
            </form>
          )}

          {activeType === "note" && (
            <form onSubmit={handleNoteSubmit} className="bg-card border border-border rounded-2xl p-4 w-full flex flex-col gap-3 shadow-xl">
              <h4 className="text-sm font-bold flex items-center gap-2">📝 {t("quickAddNote")}</h4>
              <textarea autoFocus value={noteContent} onChange={e => setNoteContent(e.target.value)} placeholder={t("writeNote")} rows={3} className="bg-input border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary w-full resize-none" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setActiveType(null)} className="flex-1 py-2 text-xs font-semibold bg-input rounded-xl hover:bg-border transition-colors">{t("quickAddCancel")}</button>
                <button type="submit" disabled={!noteContent.trim()} className="flex-1 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl disabled:opacity-50 transition-opacity">{t("add")}</button>
              </div>
            </form>
          )}

          {activeType === "agenda" && (
            <form onSubmit={handleAgendaSubmit} className="bg-card border border-border rounded-2xl p-4 w-full flex flex-col gap-3 shadow-xl">
              <h4 className="text-sm font-bold flex items-center gap-2">📅 {t("quickAddAgenda")}</h4>
              <input type="text" autoFocus value={agendaTitle} onChange={e => setAgendaTitle(e.target.value)} placeholder={t("addAppointment")} className="bg-input border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary w-full" />
              <div className="flex gap-2">
                 <input type="time" value={agendaTime} onChange={e => setAgendaTime(e.target.value)} className="flex-1 bg-input border border-border rounded-xl px-2 py-2 text-sm focus:outline-none focus:border-primary" />
                 <input type="text" value={agendaLocation} onChange={e => setAgendaLocation(e.target.value)} placeholder={t("location")} className="flex-1 bg-input border border-border rounded-xl px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setActiveType(null)} className="flex-1 py-2 text-xs font-semibold bg-input rounded-xl hover:bg-border transition-colors">{t("quickAddCancel")}</button>
                <button type="submit" disabled={!agendaTitle.trim() || !agendaTime.trim()} className="flex-1 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-xl disabled:opacity-50 transition-opacity">{t("add")}</button>
              </div>
            </form>
          )}

          {activeType === "focus" && (
            <div className="bg-card border border-border rounded-2xl p-4 w-full flex flex-col gap-3 shadow-xl">
              <h4 className="text-sm font-bold flex items-center gap-2">🎯 {t("quickAddFocus")}</h4>
              <div className="grid grid-cols-2 gap-2">
                {[15, 25, 45, 60].map(mins => (
                   <button key={mins} onClick={() => startFocus(mins)} className="py-2 bg-input hover:bg-primary hover:text-primary-foreground rounded-xl text-xs font-semibold border border-border transition-colors">
                     {mins}m
                   </button>
                ))}
              </div>
              <button type="button" onClick={() => setActiveType(null)} className="w-full py-2 text-xs font-semibold bg-input rounded-xl hover:bg-border transition-colors">{t("quickAddCancel")}</button>
            </div>
          )}
        </div>
      )}

      {/* FAB Button */}
      <button
        onClick={() => {
          if (isOpen) {
            closeMenu();
          } else {
            setIsOpen(true);
          }
        }}
        aria-label={t("quickAdd")}
        className={`w-14 h-14 rounded-full shadow-lg bg-primary text-primary-foreground flex items-center justify-center transition-transform duration-300 hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-primary/30 ${isOpen ? 'rotate-45' : 'rotate-0'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
}
