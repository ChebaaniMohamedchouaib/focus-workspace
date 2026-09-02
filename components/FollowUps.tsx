"use client";

import { useState } from "react";
import { useFollowUps } from "../hooks/useFollowUps";
import { useSettings } from "./Providers";
import { getTaskSection, TaskSection, getLocalDateString } from "../lib/utils/taskDate";
import { FollowUp } from "../lib/storage/db";

export default function FollowUps() {
  const { followUps, addFollowUp, toggleFollowUp, deleteFollowUp } = useFollowUps();
  const { t } = useSettings();
  const [content, setContent] = useState("");
  
  // Default to today
  const [dueDateType, setDueDateType] = useState<"today" | "tomorrow" | "custom">("today");
  const [customDate, setCustomDate] = useState(getLocalDateString());

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    let finalDate = null;
    if (dueDateType === "today") {
      finalDate = getLocalDateString();
    } else if (dueDateType === "tomorrow") {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      finalDate = getLocalDateString(d);
    } else {
      finalDate = customDate;
    }

    await addFollowUp(content, finalDate);
    setContent("");
  };

  const grouped: Record<TaskSection, FollowUp[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    thisWeek: [],
    later: [],
    noDate: []
  };

  followUps.forEach(task => {
    const section = getTaskSection(task);
    grouped[section].push(task);
  });

  const sectionConfig: { key: TaskSection; titleKey: Parameters<typeof t>[0]; icon: string }[] = [
    { key: "overdue", titleKey: "taskOverdue", icon: "🔴" },
    { key: "today", titleKey: "taskToday", icon: "📅" },
    { key: "tomorrow", titleKey: "taskTomorrow", icon: "📅" },
    { key: "thisWeek", titleKey: "taskThisWeek", icon: "📆" },
    { key: "later", titleKey: "taskLater", icon: "🗓️" },
    { key: "noDate", titleKey: "taskNoDate", icon: "📋" },
  ];

  return (
    <div className="p-5 flex flex-col gap-6 pb-24 w-full">
      <form onSubmit={handleAdd} className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3">
        <input 
          type="text" 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t("addTask")}
          className="bg-input border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
        />
        <div className="flex gap-2 w-full">
          <select
            value={dueDateType}
            onChange={(e) => setDueDateType(e.target.value as any)}
            className="flex-1 bg-input border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary appearance-none"
          >
            <option value="today">{t("taskToday")}</option>
            <option value="tomorrow">{t("taskTomorrow")}</option>
            <option value="custom">{t("chooseDate")}</option>
          </select>
          {dueDateType === "custom" && (
            <input 
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="flex-1 bg-input border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          )}
        </div>
        <button 
          type="submit"
          disabled={!content.trim()}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity w-full mt-1"
        >
          {t("add")}
        </button>
      </form>

      <div className="flex flex-col gap-6">
        {sectionConfig.map(({ key, titleKey, icon }) => {
          const tasks = grouped[key];
          if (tasks.length === 0) return null;

          return (
            <div key={key} className="flex flex-col gap-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <span>{icon}</span>
                {t(titleKey)}
              </h3>
              <div className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3">
                {tasks.map((task) => (
                  <div key={task.id} className={`flex justify-between items-center p-3 rounded-xl border border-border transition-opacity ${task.done ? 'bg-background/50 opacity-60' : 'bg-input'}`}>
                    <div className="flex items-center gap-3 flex-1 overflow-hidden">
                      <input 
                        type="checkbox" 
                        checked={task.done}
                        onChange={() => task.id && toggleFollowUp(task.id, task.done)}
                        className="w-5 h-5 rounded-full border-border text-primary focus:ring-primary bg-transparent shrink-0"
                      />
                      <div className="flex flex-col">
                         <span className={`text-sm truncate ${task.done ? 'line-through text-muted' : 'text-foreground font-semibold'}`}>
                           {task.text}
                         </span>
                         {key === 'thisWeek' || key === 'later' ? (
                           <span className="text-[10px] text-muted">
                             {task.dueDate}
                           </span>
                         ) : null}
                      </div>
                    </div>
                    <button 
                      onClick={() => task.id && deleteFollowUp(task.id)}
                      className="text-muted hover:text-red-500 ml-2 w-6 h-6 flex items-center justify-center rounded-full transition-colors shrink-0"
                      title="Delete"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {followUps.length === 0 && (
          <p className="text-xs text-muted text-center py-4">{t("noTasksSection")}</p>
        )}
      </div>
    </div>
  );
}
