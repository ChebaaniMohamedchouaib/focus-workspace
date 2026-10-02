"use client";

import React, { useState, useEffect, useRef } from "react";
import { Note } from "../lib/storage/db";
import { useSettings } from "./Providers";
import { 
  X, 
  Trash2, 
  Copy, 
  Check, 
  Calendar, 
  Clock, 
  Save, 
  AlertCircle 
} from "lucide-react";
import { Button } from "./ui/Button";
import { IconButton } from "./ui/IconButton";
import { Badge } from "./ui/Badge";

export const NOTE_COLOR_OPTIONS = [
  { labelAr: "افتراضي", labelEn: "Default", labelFr: "Défaut", value: "#1E212B" },
  { labelAr: "زمردي", labelEn: "Emerald", labelFr: "Émeraude", value: "#1B2824" },
  { labelAr: "بنفسجي", labelEn: "Purple", labelFr: "Violet", value: "#261E2E" },
  { labelAr: "عنبري", labelEn: "Amber", labelFr: "Ambre", value: "#2A231C" },
  { labelAr: "أزرق", labelEn: "Blue", labelFr: "Bleu", value: "#1A2533" },
];

interface NoteModalProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, content: string, color: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

interface NoteModalContentProps {
  note: Note;
  onClose: () => void;
  onSave: (id: string, content: string, color: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function NoteModalContent({
  note,
  onClose,
  onSave,
  onDelete,
}: NoteModalContentProps) {
  const { t, language } = useSettings();

  const [content, setContent] = useState(note.content || "");
  const [selectedColor, setSelectedColor] = useState(note.color || "#1E212B");
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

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
    content.trim() !== (note.content || "").trim() || 
    selectedColor !== (note.color || "#1E212B");

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy note", err);
    }
  };

  const handleSave = async () => {
    if (!note.id || !content.trim()) return;
    try {
      setIsSaving(true);
      await onSave(note.id, content.trim(), selectedColor);
      
      // Dispatch in-app notification toast
      window.dispatchEvent(
        new CustomEvent("in-app-notification", {
          detail: {
            title: language === "ar" ? "الملاحظات" : "Notes",
            body: t("noteUpdated") || "Note updated successfully",
          },
        })
      );
      onClose();
    } catch (err) {
      console.error("Failed to save note", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!note.id) return;
    try {
      await onDelete(note.id);
      window.dispatchEvent(
        new CustomEvent("in-app-notification", {
          detail: {
            title: language === "ar" ? "الملاحظات" : "Notes",
            body: t("deleteNote") || "Note deleted",
          },
        })
      );
      onClose();
    } catch (err) {
      console.error("Failed to delete note", err);
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return "";
    const locale = language === "ar" ? "ar-DZ" : language === "fr" ? "fr-FR" : "en-US";
    return new Date(timestamp).toLocaleString(locale, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
    >
      <div
        ref={modalRef}
        className="w-full max-w-lg rounded-3xl border border-border/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all animate-in zoom-in-95 duration-200"
        style={{ backgroundColor: selectedColor }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-black/20 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            <h3 id="note-modal-title" className="text-sm font-bold text-foreground">
              {t("editNote") || "تعديل الملاحظة"}
            </h3>
            {isModified && (
              <Badge variant="primary" size="sm" className="text-[10px]">
                {language === "ar" ? "معدّل" : "Modified"}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            <IconButton
              size="sm"
              onClick={handleCopy}
              className="text-foreground/80 hover:text-foreground hover:bg-white/10 transition-colors"
              title={t("copyNote") || "نسخ النص"}
              aria-label={t("copyNote") || "نسخ النص"}
            >
              {isCopied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
            </IconButton>

            <IconButton
              size="sm"
              onClick={onClose}
              className="text-foreground/80 hover:text-foreground hover:bg-white/10 transition-colors"
              title={t("cancel") || "إغلاق"}
              aria-label={t("cancel") || "إغلاق"}
            >
              <X size={17} />
            </IconButton>
          </div>
        </div>

        {/* Modal Body / Textarea displaying full content */}
        <div className="p-5 flex-1 flex flex-col overflow-y-auto">
          <textarea
            ref={textareaRef}
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("notePlaceholder") || "اكتب ملاحظتك هنا بالتفصيل..."}
            className="w-full flex-1 bg-black/15 border border-white/10 rounded-2xl p-4 text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 resize-none leading-relaxed transition-all min-h-[180px]"
          />

          {/* Character & Word Statistics & Date */}
          <div className="flex items-center justify-between text-[11px] text-muted/90 pt-3 px-1 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <span>
                {wordCount} {t("words") || "كلمة"}
              </span>
              <span>•</span>
              <span>
                {charCount} {t("characters") || "حرف"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <Clock size={12} className="text-muted" />
              <span>
                {t("lastEdited") || "آخر تعديل"}: {formatDate(note.updatedAt || note.createdAt)}
              </span>
            </div>
          </div>

          {/* Color Picker Palette */}
          <div className="pt-4 border-t border-white/10 mt-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground/80">
                {t("noteColor") || "اللون"}:
              </span>
              <div className="flex items-center gap-2">
                {NOTE_COLOR_OPTIONS.map((c) => {
                  const isSelected = selectedColor === c.value;
                  const label = language === "ar" ? c.labelAr : language === "fr" ? c.labelFr : c.labelEn;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setSelectedColor(c.value)}
                      className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center ${
                        isSelected
                          ? "border-primary ring-2 ring-primary/40 scale-110 shadow-md"
                          : "border-white/20 hover:scale-105 opacity-80 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={label}
                      aria-label={label}
                    >
                      {isSelected && <Check size={13} className="text-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Created At Timestamp Badge */}
            {note.createdAt && (
              <span className="text-[10px] text-muted/80 flex items-center gap-1 font-mono">
                <Calendar size={11} />
                <span>{t("created") || "تم الإنشاء"}: {formatDate(note.createdAt)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-4 border-t border-white/10 bg-black/25 backdrop-blur-sm flex items-center justify-between gap-3 shrink-0">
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
                <span>{t("deleteNote") || "حذف"}</span>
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
              disabled={!content.trim() || isSaving || !isModified}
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

export default function NoteModal({
  note,
  isOpen,
  onClose,
  onSave,
  onDelete,
}: NoteModalProps) {
  if (!isOpen || !note) return null;

  return (
    <NoteModalContent
      key={note.id}
      note={note}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}
