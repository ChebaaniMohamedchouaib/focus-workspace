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

// Explicit Initialization/Seeding Logic
export async function initializeDefaults() {
  const isSeeded = await db.settings.get('isSeeded');
  
  if (!isSeeded) {
    // Seed default timer state
    await db.timer.put({
      id: 'current',
      initialDuration: 1500, // 25 mins
      remaining: 1500,
      endTime: null,
      isRunning: false,
      isCompleted: false,
    });

    // Seed default sticky notes
    await db.notes.bulkAdd([
      {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        content: 'تجهيز بنية قاعدة البيانات لمشروع TechByCMC...',
        color: '#141414',
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: crypto.randomUUID ? crypto.randomUUID() : (Date.now()+1).toString(),
        content: 'أفكار لتصميم PWA: استخدام Bottom Navigation.',
        color: '#1E1E1E',
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ]);

    // Seed default appointments
    const today = new Date().toISOString().split('T')[0];
    await db.appointments.bulkAdd([
      { title: "محاضرة جامعة محمد خيضر بسكرة", date: today, time: "14:00", location: "القاعة 4" },
      { title: "حصة التدريب الرياضي", date: today, time: "17:30", location: "الصالة الرياضية" }
    ]);

    // Seed default follow-ups
    await db.followUps.bulkAdd([
      { text: "مراجعة كود الواجهة الخلفية مع الصديق", done: false }
    ]);

    // Mark as seeded
    await db.settings.put({ key: 'isSeeded', value: true });
  }
}

// Hook into db open to ensure defaults are populated
db.on('ready', async () => {
  await initializeDefaults();
});

export { db };
