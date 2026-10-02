import Dexie, { type EntityTable } from 'dexie';

export interface TimerState {
  id: string; // 'current'
  initialDuration: number;
  remaining: number;
  endTime: number | null;
  isRunning: boolean;
  isCompleted: boolean;
  currentTitle?: string;
}

export interface Note {
  id: string; // UUID for sticky notes
  content: string;
  color: string;
  createdAt: number;
  updatedAt: number;
}

export interface Appointment {
  id?: number;
  title: string;
  date: string;
  time: string;
  location: string;
  alertBefore?: number; // Minutes before the appointment
  notified?: boolean;
}

export interface FollowUp {
  id?: number;
  text: string;
  done: boolean;
  dueDate?: string | null;
}

export interface HistorySession {
  id?: number;
  title?: string;
  duration: number; // in seconds
  completedAt: string; // ISO date string
}

export interface Setting {
  key: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any;
}

const db = new Dexie('FocusWorkspaceDB') as Dexie & {
  timer: EntityTable<TimerState, 'id'>;
  notes: EntityTable<Note, 'id'>;
  appointments: EntityTable<Appointment, 'id'>;
  followUps: EntityTable<FollowUp, 'id'>;
  history: EntityTable<HistorySession, 'id'>;
  settings: EntityTable<Setting, 'key'>;
};

// Version 1 Schema
db.version(1).stores({
  timer: 'id',
  notes: 'id',
  appointments: '++id, time, title',
  followUps: '++id, done',
  settings: 'key'
});

// Version 2 Schema (Agenda & Sticky Notes)
db.version(2).stores({
  timer: 'id',
  notes: 'id, createdAt, updatedAt',
  appointments: '++id, date, time, title, location',
  followUps: '++id, done',
  settings: 'key'
}).upgrade(tx => {
  tx.table('notes').toCollection().modify(note => {
    if (!note.createdAt) note.createdAt = Date.now();
    if (!note.color) note.color = '#141414';
    if (note.id === 'main') {
      note.id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    }
  });

  const today = new Date().toISOString().split('T')[0];
  tx.table('appointments').toCollection().modify(apt => {
    if (!apt.date) apt.date = today;
    if (!apt.location) apt.location = 'مكتب العمل';
  });
});

// Version 3 Schema (Timer History)
db.version(3).stores({
  timer: 'id',
  notes: 'id, createdAt, updatedAt',
  appointments: '++id, date, time, title, location',
  followUps: '++id, done',
  history: '++id, completedAt',
  settings: 'key'
});

// Version 4 Schema (Session Titles)
db.version(4).stores({
  timer: 'id',
  notes: 'id, createdAt, updatedAt',
  appointments: '++id, date, time, title, location',
  followUps: '++id, done',
  history: '++id, completedAt',
  settings: 'key'
});

// Explicit Initialization & Dummy Data Cleanup Logic
export async function initializeDefaults() {
  // Ensure default timer state exists
  const currentTimer = await db.timer.get('current');
  if (!currentTimer) {
    await db.timer.put({
      id: 'current',
      initialDuration: 1500, // 25 mins
      remaining: 1500,
      endTime: null,
      isRunning: false,
      isCompleted: false,
    });
  }

  // Clean up legacy dummy / mock data if present in IndexedDB
  try {
    const mockNotes = await db.notes.filter(n => 
      n.content.includes('TechByCMC') || 
      n.content.includes('أفكار لتصميم PWA')
    ).toArray();
    for (const note of mockNotes) {
      if (note.id) await db.notes.delete(note.id);
    }

    const mockAppointments = await db.appointments.filter(a => 
      a.title.includes('محاضرة جامعة محمد خيضر') || 
      a.title.includes('حصة التدريب الرياضي')
    ).toArray();
    for (const apt of mockAppointments) {
      if (apt.id) await db.appointments.delete(apt.id);
    }

    const mockFollowUps = await db.followUps.filter(f => 
      f.text.includes('مراجعة كود الواجهة الخلفية مع الصديق')
    ).toArray();
    for (const followUp of mockFollowUps) {
      if (followUp.id) await db.followUps.delete(followUp.id);
    }
  } catch (err) {
    console.warn('Mock data cleanup warning:', err);
  }

  const isSeeded = await db.settings.get('isSeeded');
  if (!isSeeded) {
    await db.settings.put({ key: 'isSeeded', value: true });
  }
}

// Hook into db open to ensure defaults and clean state
db.on('ready', async () => {
  await initializeDefaults();
});

export { db };
