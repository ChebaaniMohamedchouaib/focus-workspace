"use client";

import { useState } from "react";
import { useFollowUps } from "../hooks/useFollowUps";
import { useSettings } from "./Providers";
import { getTaskSection, TaskSection, getLocalDateString } from "../lib/utils/taskDate";
import { FollowUp } from "../lib/storage/db";
import { 
  Trash2, 
  Plus, 
  Calendar as CalendarIcon, 
  AlertCircle, 
  Clock, 
  CheckSquare, 
  Flame,
  Sparkles,
  Edit3
} from "lucide-react";
import TaskModal from "./TaskModal";
import { IconButton } from "./ui/IconButton";
import { Card } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

type FilterTab = "all" | "today" | "thisWeek" | "completed";

export default function FollowUps() {
  const { followUps, toggleFollowUp, deleteFollowUp, addFollowUp, updateFollowUp } = useFollowUps();
  const { t, language } = useSettings();

  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [newText, setNewText] = useState("");
  const [newDueDate, setNewDueDate] = useState(getLocalDateString());
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTaskModal, setActiveTaskModal] = useState<FollowUp | null>(null);

  // Calculate real metrics
  const totalTasks = followUps.length;
  const completedTasks = followUps.filter(t => t.done).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Filter tasks
  const filteredTasks = followUps.filter(task => {
    const section = getTaskSection(task);
    if (activeFilter === "completed") return task.done;
    if (activeFilter === "today") return section === "today" || section === "overdue";
    if (activeFilter === "thisWeek") return section === "today" || section === "tomorrow" || section === "thisWeek";
    return true;
  });

  // Group by section
  const grouped: Record<TaskSection, FollowUp[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    thisWeek: [],
    later: [],
    noDate: []
  };

  filteredTasks.forEach(task => {
    const section = getTaskSection(task);
    grouped[section].push(task);
  });

  const sectionConfig: { key: TaskSection; titleKey: Parameters<typeof t>[0]; icon: React.ReactNode; badgeVar: 'danger' | 'primary' | 'warning' | 'default' }[] = [
    { key: "overdue", titleKey: "taskOverdue", icon: <AlertCircle size={15} className="text-danger" />, badgeVar: "danger" },
    { key: "today", titleKey: "taskToday", icon: <Clock size={15} className="text-primary" />, badgeVar: "primary" },
    { key: "tomorrow", titleKey: "taskTomorrow", icon: <CalendarIcon size={15} className="text-amber-400" />, badgeVar: "warning" },
    { key: "thisWeek", titleKey: "taskThisWeek", icon: <CalendarIcon size={15} className="text-muted" />, badgeVar: "default" },
    { key: "later", titleKey: "taskLater", icon: <CalendarIcon size={15} className="text-muted" />, badgeVar: "default" },
    { key: "noDate", titleKey: "taskNoDate", icon: <Clock size={15} className="text-muted" />, badgeVar: "default" },
  ];

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    await addFollowUp(newText.trim(), newDueDate || null);
    setNewText("");
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* 1. Progress Metric Card (like Image 1 Right) */}
      <Card elevated className="flex flex-col gap-3.5 bg-gradient-to-br from-surface to-surface-elevated/80 border-border/80 p-4">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[11px] font-semibold text-muted tracking-wider">
              {language === "ar" ? "معدل الإنجاز العام" : "Completion Rate"}
            </span>
            <div className="text-2xl font-extrabold text-foreground font-mono mt-0.5">
              {completionRate}%
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/20 text-xs font-bold">
            <Flame size={14} className="text-primary" />
            <span>{completedTasks} / {totalTasks} {t("navTasks")}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-surface-elevated overflow-hidden border border-border/40">
          <div 
            className="h-full bg-gradient-to-r from-primary to-primary-hover rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>

        {/* Motivation line */}
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <Sparkles size={13} className="text-amber-400 shrink-0" />
          <span>
            {completedTasks === totalTasks && totalTasks > 0
              ? (language === "ar" ? "رائع جداً! جميع المهام مكتملة." : "All tasks completed!")
              : (language === "ar" ? `متبقي ${totalTasks - completedTasks} مهام لإكمال القائمة.` : `${totalTasks - completedTasks} tasks remaining.`)}
          </span>
        </div>
      </Card>

      {/* 2. Filter Tabs & Quick Add Button */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 bg-surface-elevated/60 p-1 rounded-xl border border-border/60">
          {(['all', 'today', 'thisWeek', 'completed'] as FilterTab[]).map(tab => {
            const labels: Record<FilterTab, string> = {
              all: language === "ar" ? "الكل" : "All",
              today: t("taskToday") || "اليوم",
              thisWeek: t("taskThisWeek") || "هذا الأسبوع",
              completed: language === "ar" ? "المكتملة" : "Done"
            };
            const isSelected = activeFilter === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isSelected 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAddForm(!showAddForm)}
          className="gap-1.5 text-xs font-bold"
        >
          <Plus size={14} />
          <span>{t("addTask") || "مهمة جديدة"}</span>
        </Button>
      </div>

      {/* 3. Inline Task Creation Form */}
      {showAddForm && (
        <Card elevated className="flex flex-col gap-3 p-4 bg-surface-elevated/90 border-primary/30 shadow-lg animate-fadeIn">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Plus size={14} className="text-primary" /> {t("addTask")}
          </h4>
          <form onSubmit={handleCreateTask} className="flex flex-col gap-3">
            <input
              type="text"
              autoFocus
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="اكتب نص المهمة..."
              className="w-full bg-input border border-border/70 rounded-xl p-2.5 text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
            />
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="bg-input border border-border/70 rounded-xl p-2 text-xs text-foreground focus:outline-none flex-1"
              />
              <Button type="submit" size="sm" disabled={!newText.trim()} className="font-bold">
                {t("add")}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* 4. Grouped Task Sections */}
      {sectionConfig.map(({ key, titleKey, icon, badgeVar }) => {
        const tasks = grouped[key];
        if (tasks.length === 0) return null;

        return (
          <div key={key} className="flex flex-col gap-2">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
                {icon}
                <span>{t(titleKey)}</span>
              </h3>
              <Badge variant={badgeVar} size="sm">
                {tasks.length}
              </Badge>
            </div>

            <Card className="flex flex-col gap-1.5 p-2 bg-surface/70 border-border/60">
              {tasks.map((task) => (
                <div 
                  key={task.id} 
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveTaskModal(task)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveTaskModal(task);
                    }
                  }}
                  className={`flex justify-between items-center p-3 rounded-xl transition-all border border-border/40 cursor-pointer group hover:border-primary/50 hover:shadow-sm select-none ${
                    task.done 
                      ? 'bg-surface/40 opacity-60' 
                      : 'bg-surface-elevated/50 hover:bg-surface-elevated/80'
                  }`}
                  title={t("viewTask") || "انقر لعرض وتعديل المهمة"}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div 
                      className="relative flex items-center justify-center w-5 h-5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input 
                        type="checkbox" 
                        checked={task.done}
                        onChange={() => task.id && toggleFollowUp(task.id, task.done)}
                        className="w-5 h-5 rounded-md border-border text-primary focus:ring-primary/40 cursor-pointer accent-primary"
                        aria-label={task.text}
                      />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className={`text-xs font-medium truncate ${
                        task.done ? 'line-through text-muted' : 'text-foreground font-semibold'
                      }`}>
                        {task.text}
                      </span>
                      {task.dueDate && (
                        <span className="text-[10px] text-muted font-mono mt-0.5 flex items-center gap-1">
                          <CalendarIcon size={10} />
                          {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span 
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-primary p-1"
                      title={t("editTask") || "تعديل"}
                    >
                      <Edit3 size={13} />
                    </span>

                    <IconButton 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (task.id) deleteFollowUp(task.id);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-muted hover:text-danger shrink-0"
                      title={t("deleteTask") || "حذف"}
                      aria-label={t("deleteTask") || "حذف"}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        );
      })}

      {/* Empty State */}
      {filteredTasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-elevated flex items-center justify-center text-border mb-3">
            <CheckSquare size={28} />
          </div>
          <p className="text-xs font-semibold text-muted">{t("noTasksSection")}</p>
        </div>
      )}

      {/* Task View & Edit Modal */}
      <TaskModal
        task={activeTaskModal}
        isOpen={!!activeTaskModal}
        onClose={() => setActiveTaskModal(null)}
        onSave={updateFollowUp}
        onDelete={deleteFollowUp}
        onToggle={toggleFollowUp}
      />
    </div>
  );
}
