"use client";

import { useNotes } from "../hooks/useNotes";

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useNotes();

  const handleAdd = () => {
    addNote(""); // Add empty note
  };

  return (
    <section className="flex flex-col gap-4 flex-1">
      <button 
        onClick={handleAdd}
        className="bg-white text-black px-4 py-3 rounded-xl text-sm font-bold w-full shadow-lg"
      >
        + إضافة قصاصة جديدة
      </button>

      <div className="grid grid-cols-2 gap-3 pb-4">
        {notes.map((note) => (
          <div 
            key={note.id} 
            className="rounded-2xl p-3 relative shadow-md flex flex-col h-40"
            style={{ backgroundColor: note.color || '#141414', border: note.color === '#141414' ? '1px solid #222' : 'none' }}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] text-gray-400 font-mono">
                {new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <button 
                onClick={() => deleteNote(note.id)}
                className="text-gray-500 hover:text-red-500 w-5 h-5 flex items-center justify-center rounded-full bg-black/20"
                aria-label="Delete note"
              >
                ✕
              </button>
            </div>
            
            <textarea
              value={note.content}
              onChange={(e) => updateNote(note.id, e.target.value)}
              placeholder="اكتب هنا..."
              className="w-full bg-transparent text-sm text-gray-200 flex-1 focus:outline-none resize-none"
            />

            {/* Color picker circles */}
            <div className="flex gap-1 mt-2 justify-end">
              {['#141414', '#1e3a8a', '#14532d', '#7f1d1d', '#701a75'].map(color => (
                <button
                  key={color}
                  onClick={() => updateNote(note.id, note.content, color)}
                  className={`w-3 h-3 rounded-full border ${note.color === color ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                  aria-label="Change color"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {notes.length === 0 && (
        <p className="text-xs text-gray-500 text-center py-10">لا توجد قصاصات حالياً</p>
      )}
    </section>
  );
}
