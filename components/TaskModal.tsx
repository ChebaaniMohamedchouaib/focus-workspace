"use client";

import React, { useState, useEffect, useRef } from "react";
import { FollowUp } from "../lib/storage/db";
import { useSettings } from "./Providers";
import { 
  X, 
  Trash2, 
  Copy, 
  Check, 
  Calendar as CalendarIcon, 
  Clock, 
  Save, 
  AlertCircle,
  CheckCircle2,
  Circle,
  Sparkles
} from "lucide-react";
import { Button } from "./ui/Button";
import { IconButton } from "./ui/IconButton";
import { Badge } from "./ui/Badge";
import { getLocalDateString } from "../lib/utils/taskDate";

interface TaskModalProps {
  task: FollowUp | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: number, text: string, dueDate: string | null, done?: boolean) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onToggle?: (id: number, currentDone: boolean) => Promise<void>;
}

interface TaskModalContentProps {
  task: FollowUp;
  onClose: () => void;
  onSave: (id: number, text: string, dueDate: string | null, done?: boolean) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

function TaskModalContent({
  task,
  onClose,
  onSave,
  onDelete,
}: TaskModalContentProps) {
  const { t, language } = useSettings();

  const [text, setText] = useState(task.text || "");
  const [dueDate, setDueDate] = useState<string>(task.dueDate || "");
  const [isDone, setIsDone] = useState<boolean>(!!task.done);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const todayStr = getLocalDateString();
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = getLocalDateString(tomorrowDate);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showDeleteConfirm) {
          setShowDeleteConfirm(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDeleteConfirm, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isModified = 
    text.trim() !== (task.text || "").trim() || 
    (dueDate || null) !== (task.dueDate || null) ||
    isDone !== !!task.done;

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy task", err);
    }
  };

  const handleSave = async () => {
    if (!task.id || !text.trim()) return;
    try {
      setIsSaving(true);
      await onSave(task.id, text.trim(), dueDate.trim() || null, isDone);
      
      // Dispatch in-app notification toast
      window.dispatchEvent(
        new CustomEvent("in-app-notification", {
          detail: {
            title: language === "ar" ? "المهام" : "Tasks",
            body: t("taskUpdated") || "Task updated successfully",
          },
        })
      );
      onClose();
    } catch (err) {
      console.error("Failed to save task", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task.id) return;
    try {
      await onDelete(task.id);
      window.dispatchEvent(
        new CustomEvent("in-app-notification", {
          detail: {
            title: language === "ar" ? "المهام" : "Tasks",
            body: t("deleteTask") || "Task deleted",
          },
        })
      );
      onClose();
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        ref={modalRef}
        className="w-full max-w-lg rounded-3xl border border-border/80 bg-surface-elevated/95 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/70 bg-surface/50 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDone(!isDone)}
              className="flex items-center gap-1.5 p-1 rounded-lg text-muted hover:text-foreground transition-colors"
              title={isDone ? (t("taskCompleted") || "مكتملة") : (t("taskPending") || "قيد الإنجاز")}
            >
              {isDone ? (
                <CheckCircle2 size={18} className="text-emerald-400" />
              ) : (
                <Circle size={18} className="text-muted hover:text-primary" />
              )}
            </button>
            <h3 id="task-modal-title" className="text-sm font-bold text-foreground">
              {t("taskDetails") || "تفاصيل المهمة"}
            </h3>
            {isDone ? (
              <Badge variant="success" size="sm" className="text-[10px]">
                {t("taskCompleted") || "مكتملة"}
              </Badge>
            ) : (
              <Badge variant="primary" size="sm" className="text-[10px]">
                {t("taskPending") || "قيد الإنجاز"}
              </Badge>
            )}
            {isModified && (
              <Badge variant="warning" size="sm" className="text-[10px]">
                {language === "ar" ? "معدّل" : "Modified"}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            <IconButton
              size="sm"
              onClick={handleCopy}
              className="text-foreground/80 hover:text-foreground hover:bg-surface-elevated transition-colors"
              title={t("copyTask") || "نسخ المهمة"}
              aria-label={t("copyTask") || "نسخ المهمة"}
            >
              {isCopied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
            </IconButton>

            <IconButton
              size="sm"
              onClick={onClose}
              className="text-foreground/80 hover:text-foreground hover:bg-surface-elevated transition-colors"
              title={t("cancel") || "إغلاق"}
              aria-label={t("cancel") || "إغلاق"}
            >
              <X size={17} />
            </IconButton>
          </div>
        </div>

        {/* Modal Body / Full Textarea */}
        <div className="p-5 flex-1 flex flex-col overflow-y-auto gap-4">
          <div className="flex flex-col gap-1.5 flex-1">
            <label className="text-xs font-semibold text-muted flex items-center justify-between">
              <span>{language === "ar" ? "نص المهمة الكامل:" : "Full Task Content:"}</span>
              <span className="text-[10px] font-mono text-muted/80">
                {wordCount} {t("words") || "كلمة"} • {charCount} {t("characters") || "حرف"}
              </span>
            </label>
            <textarea
              ref={textareaRef}
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("taskPlaceholder") || "اكتب تفاصيل المهمة هنا..."}
              className={`w-full flex-1 bg-input/70 border border-border/70 rounded-2xl p-4 text-sm text-foreground placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none leading-relaxed transition-all min-h-[140px] ${
                isDone ? 'line-through text-muted/70' : ''
              }`}
            />
          </div>

          {/* Due Date & Shortcuts Section */}
          <div className="p-3.5 rounded-2xl bg-surface/70 border border-border/60 flex flex-col gap-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <CalendarIcon size={14} className="text-primary" />
                {t("dueDate") || "تاريخ الاستحقاق"}:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setDueDate(todayStr)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    dueDate === todayStr
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-surface-elevated text-muted hover:text-foreground border border-border/40"
                  }`}
                >
                  {t("taskToday") || "اليوم"}
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(tomorrowStr)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    dueDate === tomorrowStr
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-surface-elevated text-muted hover:text-foreground border border-border/40"
                  }`}
                >
                  {t("taskTomorrow") || "غداً"}
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate("")}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    !dueDate
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-surface-elevated text-muted hover:text-foreground border border-border/40"
                  }`}
                >
                  {t("noDueDate") || "بدون تاريخ"}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-input border border-border/70 rounded-xl p-2.5 text-xs text-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Toggle Done Button status */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-surface/50 border border-border/40">
            <div className="flex items-center gap-2.5">
              <Sparkles size={15} className="text-amber-400" />
              <span className="text-xs font-semibold text-foreground">
                {language === "ar" ? "حالة الإنجاز:" : "Task Status:"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsDone(!isDone)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isDone 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-primary/15 text-primary border border-primary/25 hover:bg-primary/25'
              }`}
            >
              {isDone ? <Check size={13} /> : <Clock size={13} />}
              <span>{isDone ? (t("taskCompleted") || "مكتملة") : (t("taskPending") || "قيد الإنجاز")}</span>
            </button>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-4 border-t border-border/70 bg-surface/60 flex items-center justify-between gap-3 shrink-0">
          <div>
            {!showDeleteConfirm ? (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                className="gap-1.5 text-xs"
              >
                <Trash2 size={14} />
                <span>{t("deleteTask") || "حذف"}</span>
              </Button>
            ) : (
              <div className="flex items-center gap-1.5 animate-in fade-in duration-150">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={handleDelete}
                  className="gap-1 text-xs bg-danger hover:bg-danger/90 text-white font-bold"
                >
                  <AlertCircle size={13} />
                  <span>{language === "ar" ? "تأكيد الحذف" : "Confirm"}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-xs"
                >
                  {t("cancel") || "إلغاء"}
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              {t("cancel") || "إلغاء"}
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!text.trim() || isSaving || !isModified}
              onClick={handleSave}
              className="gap-1.5 text-xs font-bold shadow-md"
            >
              <Save size={14} />
              <span>{isSaving ? "..." : (t("saveChanges") || "حفظ التعديلات")}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TaskModal({
  task,
  isOpen,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  if (!isOpen || !task) return null;

  return (
    <TaskModalContent
      key={task.id}
      task={task}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}
