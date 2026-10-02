"use client";

import { useState } from "react";
import { useNotes } from "../hooks/useNotes";
import { useSettings } from "./Providers";
import { Note } from "../lib/storage/db";
import NoteModal, { NOTE_COLOR_OPTIONS } from "./NoteModal";
import { Trash2, StickyNote, Plus, Send, X, Edit3, Maximize2 } from "lucide-react";
import { IconButton } from "./ui/IconButton";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const { t, language } = useSettings();

  const [showAddForm, setShowAddForm] = useState(false);
  const [content, setContent] = useState("");
  const [selectedColor, setSelectedColor] = useState(NOTE_COLOR_OPTIONS[0].value);
  const [activeNoteForModal, setActiveNoteForModal] = useState<Note | null>(null);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await addNote(content.trim(), selectedColor);
    setContent("");
    setShowAddForm(false);
  };

  const handleOpenNoteModal = (note: Note) => {
    setActiveNoteForModal(note);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Top Action Bar */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-foreground">
            {language === "ar" ? "كل الملاحظات" : language === "fr" ? "Toutes les notes" : "All Notes"}
          </span>
          <Badge variant="primary" size="sm">
            {notes.length}
          </Badge>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAddForm(!showAddForm)}
          className="gap-1.5 text-xs font-bold"
        >
          {showAddForm ? <X size={14} /> : <Plus size={14} />}
          <span>{showAddForm ? (t("quickAddCancel") || "إلغاء") : (t("writeNote") || "ملاحظة جديدة")}</span>
        </Button>
      </div>

      {/* Add Note Inline Form */}
      {showAddForm && (
        <Card elevated className="flex flex-col gap-3 p-4 bg-surface-elevated/90 border-primary/30 shadow-lg animate-in fade-in duration-200">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <StickyNote size={14} className="text-amber-400" /> {t("writeNote")}
          </h4>
          <form onSubmit={handleCreateNote} className="flex flex-col gap-3">
            <textarea
              autoFocus
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t("notePlaceholder") || "اكتب فكرتك هنا بالتفصيل..."}
              className="w-full bg-input border border-border/70 rounded-xl p-3 text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-primary resize-none"
            />
            
            <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted">{t("noteColor") || "اللون"}:</span>
                <div className="flex items-center gap-1.5">
                  {NOTE_COLOR_OPTIONS.map((c) => {
                    const isSelected = selectedColor === c.value;
                    const label = language === "ar" ? c.labelAr : language === "fr" ? c.labelFr : c.labelEn;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setSelectedColor(c.value)}
                        className={`w-6 h-6 rounded-full border transition-transform ${
                          isSelected 
                            ? 'scale-110 border-primary ring-2 ring-primary/40' 
                            : 'border-border/60 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.value }}
                        title={label}
                        aria-label={label}
                      />
                    );
                  })}
                </div>
              </div>

              <Button type="submit" size="sm" disabled={!content.trim()} className="font-bold">
                <Send size={12} className="ms-1" />
                <span>{t("save")}</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Notes Grid */}
      <div className="grid grid-cols-2 gap-3">
        {notes.map((note) => (
          <Card 
            key={note.id} 
            role="button"
            tabIndex={0}
            onClick={() => handleOpenNoteModal(note)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpenNoteModal(note);
              }
            }}
            className="relative min-h-[140px] flex flex-col justify-between p-3.5 rounded-2xl border border-border/60 transition-all duration-200 hover:border-primary/60 hover:shadow-lg hover:scale-[1.02] active:scale-[0.99] shadow-sm overflow-hidden group cursor-pointer text-start select-none"
            style={{ backgroundColor: note.color || "#1E212B" }}
            title={t("viewNote") || "انقر لعرض وتعديل الملاحظة"}
          >
            {/* Top Date and Actions */}
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] text-muted font-mono">
                {new Date(note.updatedAt || note.createdAt).toLocaleDateString(language === "ar" ? "ar-DZ" : language === "fr" ? "fr-FR" : "en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
              
              <div className="flex items-center gap-1">
                <span 
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-primary p-0.5"
                  title={t("editNote") || "تعديل"}
                >
                  <Edit3 size={12} />
                </span>

                <IconButton 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (note.id) deleteNote(note.id);
                  }}
                  size="xs"
                  className="text-muted hover:text-danger hover:bg-black/20"
                  title={t("deleteNote") || "حذف"}
                  aria-label={t("deleteNote") || "حذف"}
                >
                  <Trash2 size={13} />
                </IconButton>
              </div>
            </div>

            {/* Note Content preview (clamped) */}
            <p className="text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed flex-1 line-clamp-6">
              {note.content}
            </p>

            {/* Bottom Visual cue */}
            <div className="pt-2 flex justify-between items-center text-[10px] text-muted/70 opacity-0 group-hover:opacity-100 transition-opacity">
              <span>{t("viewNote") || "عرض كامل"}</span>
              <Maximize2 size={11} className="text-muted/80" />
            </div>
          </Card>
        ))}
      </div>
      
      {notes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-elevated flex items-center justify-center text-border mb-3">
            <StickyNote size={28} />
          </div>
          <p className="text-xs font-semibold text-muted">{t("noNotes")}</p>
        </div>
      )}

      {/* Note View & Edit Modal */}
      <NoteModal
        note={activeNoteForModal}
        isOpen={!!activeNoteForModal}
        onClose={() => setActiveNoteForModal(null)}
        onSave={updateNote}
        onDelete={deleteNote}
      />
    </div>
  );
}
