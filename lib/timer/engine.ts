import { type TimerState } from '../storage/db';

export function calculateDerivedState(state: TimerState | undefined) {
  if (!state) {
    return {
      hours: "00",
      minutes: "25",
      seconds: "00",
      remaining: 1500,
      initialDuration: 1500,
      isRunning: false,
      isCompleted: false
    };
  }

  let currentRemaining = state.remaining;

  if (state.isRunning && state.endTime !== null) {
    currentRemaining = Math.max(0, Math.ceil((state.endTime - Date.now()) / 1000));
  }

  const h = Math.floor(currentRemaining / 3600).toString().padStart(2, "0");
  const m = Math.floor((currentRemaining % 3600) / 60).toString().padStart(2, "0");
  const s = (currentRemaining % 60).toString().padStart(2, "0");

  return {
    hours: h,
    minutes: m,
    seconds: s,
    remaining: currentRemaining,
    initialDuration: state.initialDuration,
    isRunning: state.isRunning,
    isCompleted: state.isCompleted
  };
}

// Pure transitions to apply to TimerState
export function startTransition(state: TimerState): TimerState {
  // Validate remaining before calculating endTime
  const validRemaining = state.remaining > 0 ? state.remaining : state.initialDuration;
  return {
    ...state,
    isRunning: true,
    endTime: Date.now() + validRemaining * 1000,
    remaining: validRemaining,
    isCompleted: false,
  };
}

export function pauseTransition(state: TimerState): TimerState {
  if (!state.isRunning || !state.endTime) return state;
  const newRemaining = Math.max(0, Math.ceil((state.endTime - Date.now()) / 1000));
  return {
    ...state,
    isRunning: false,
    endTime: null,
    remaining: newRemaining,
  };
}

export function resetTransition(state: TimerState): TimerState {
  return {
    ...state,
    isRunning: false,
    endTime: null,
    remaining: state.initialDuration,
    isCompleted: false,
  };
}

export function setDurationTransition(state: TimerState, newDuration: number): TimerState {
  return {
    ...state,
    isRunning: false,
    endTime: null,
    initialDuration: newDuration,
    remaining: newDuration,
    isCompleted: false,
  };
}

export function setTitleTransition(state: TimerState, title: string): TimerState {
  return {
    ...state,
    currentTitle: title,
  };
}

export function completeTransition(state: TimerState): TimerState {
  return {
    ...state,
    isRunning: false,
    endTime: null,
    remaining: 0,
    isCompleted: true,
  };
}
