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

  const updateFollowUp = async (id: number, text: string, dueDate: string | null = null, done?: boolean) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const changes: any = { text, dueDate };
    if (typeof done === 'boolean') {
      changes.done = done;
    }
    await db.followUps.update(id, changes);
  };

  const deleteFollowUp = async (id: number) => {
    await db.followUps.delete(id);
  };

  return {
    followUps: followUps || [],
    addFollowUp,
    updateFollowUp,
    toggleFollowUp,
    deleteFollowUp
  };
}
