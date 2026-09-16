import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';

export function useNotes() {
  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray());

  const addNote = async (content: string, color: string = '#141414') => {
    const id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    await db.notes.put({
      id,
      content,
      color,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  };

  const updateNote = async (id: string, content: string, color?: string) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const changes: any = { content, updatedAt: Date.now() };
    if (color) changes.color = color;
    await db.notes.update(id, changes);
  };

  const deleteNote = async (id: string) => {
    await db.notes.delete(id);
  };

  return {
    notes: notes || [],
    addNote,
    updateNote,
    deleteNote
  };
}
