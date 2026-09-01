import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';

export function useHistory() {
  const history = useLiveQuery(() => db.history.orderBy('completedAt').reverse().toArray());

  const clearHistory = async () => {
    await db.history.clear();
  };

  return {
    history: history || [],
    clearHistory
  };
}
