"use client";

import { useState } from "react";
import { useNotes } from "../hooks/useNotes";
import { useSettings } from "./Providers";

export default function Notes() {
  const { notes, addNote, deleteNote } = useNotes();
  const { t } = useSettings();
  const [content, setContent] = useState("");
  const [color, setColor] = useState("#1a1a1a"); // Default color that matches input background

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await addNote(content, color);
    setContent("");
  };

  return (
    <div className="p-5 flex flex-col gap-6 pb-24 w-full">
      <form onSubmit={handleAdd} className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3">
        <textarea 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t("writeNote")}
          rows={3}
          className="bg-input border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary w-full resize-none"
        />
        <div className="flex justify-between items-center gap-2">
          <div className="flex gap-2">
            {['#1a1a1a', '#1e3a8a', '#14532d', '#7f1d1d', '#701a75'].map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full border-2 ${color === c ? 'border-primary' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <button 
            type="submit"
            disabled={!content.trim()}
            className="bg-primary text-primary-foreground px-5 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {t("add")}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-2 gap-3">
        {notes.map((note) => (
          <div 
            key={note.id} 
            className="rounded-2xl p-4 relative min-h-[120px] shadow-sm border border-border"
            style={{ backgroundColor: note.color }}
          >
            <button 
              onClick={() => note.id && deleteNote(note.id)}
              className="absolute top-2 right-2 text-white/50 hover:text-white w-6 h-6 flex items-center justify-center rounded-full bg-black/20 transition-colors"
              title="Delete"
            >
              ×
            </button>
            <p className="text-sm text-white whitespace-pre-wrap pr-4 mt-2">{note.content}</p>
          </div>
        ))}
      </div>
      
      {notes.length === 0 && (
        <p className="text-xs text-muted text-center py-4">{t("noNotes")}</p>
      )}
    </div>
  );
}
