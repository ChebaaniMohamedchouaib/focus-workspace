import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';
import {
  calculateDerivedState,
  startTransition,
  pauseTransition,
  resetTransition,
  setDurationTransition,
  setTitleTransition,
  completeTransition
} from '../lib/timer/engine';
import { sendLocalNotification } from '../utils/notifications';

export function useTimerEngine() {
  const timerDoc = useLiveQuery(() => db.timer.get('current'));
  
  // Local state to force UI re-renders every second when running
  const [, setTick] = useState(0);

  // 1. Handle Expiration (On Load / During Run)
  useEffect(() => {
    if (!timerDoc) return;

    if (timerDoc.isRunning && timerDoc.endTime !== null) {
      if (Date.now() >= timerDoc.endTime && !timerDoc.isCompleted) {
        // Expired
        db.timer.put(completeTransition(timerDoc)).then(() => {
          // Save to history
          db.history.add({
            title: timerDoc.currentTitle,
            duration: timerDoc.initialDuration,
            completedAt: new Date().toISOString()
          });
          sendLocalNotification("انتهى الوقت!", "حان وقت أخذ استراحة أو مراجعة مهام المتابعة.");
        });
      }
    }
  }, [timerDoc]);

  // 2. UI Refresh Interval
  useEffect(() => {
    if (!timerDoc || !timerDoc.isRunning) return;

    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 500);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setTick(t => t + 1); // Force immediate recalculation on wake
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerDoc?.isRunning]);

  // Actions
  const start = async () => {
    if (timerDoc) {
      await db.timer.put(startTransition(timerDoc));
    }
  };

  const pause = async () => {
    if (timerDoc) {
      await db.timer.put(pauseTransition(timerDoc));
    }
  };

  const reset = async () => {
    if (timerDoc) {
      await db.timer.put(resetTransition(timerDoc));
    }
  };

  const setDuration = async (seconds: number) => {
    if (timerDoc) {
      await db.timer.put(setDurationTransition(timerDoc, seconds));
    }
  };

  const setTitle = async (title: string) => {
    if (timerDoc) {
      await db.timer.put(setTitleTransition(timerDoc, title));
    }
  };

  const derived = calculateDerivedState(timerDoc);

  return {
    ...derived,
    currentTitle: timerDoc?.currentTitle || "",
    start,
    pause,
    reset,
    setDuration,
    setTitle,
  };
}
