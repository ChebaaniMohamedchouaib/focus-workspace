import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';

export function useFollowUps() {
  const followUps = useLiveQuery(() => db.followUps.toArray());

  const addFollowUp = async (text: string, dueDate: string | null = null) => {
    await db.followUps.add({ text, done: false, dueDate });
  };

  const toggleFollowUp = async (id: number, currentDone: boolean) => {
    await db.followUps.update(id, { done: !currentDone });
  };

  const deleteFollowUp = async (id: number) => {
    await db.followUps.delete(id);
  };

  return {
    followUps: followUps || [],
    addFollowUp,
    toggleFollowUp,
    deleteFollowUp
  };
}
