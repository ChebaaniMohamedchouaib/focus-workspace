import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';

export function useAppointments() {
  const appointments = useLiveQuery(() => db.appointments.orderBy('date').toArray());

  const addAppointment = async (title: string, date: string, time: string, location: string, alertBefore: number = 0) => {
    await db.appointments.add({ title, date, time, location, alertBefore, notified: false });
  };

  const deleteAppointment = async (id: number) => {
    await db.appointments.delete(id);
  };

  return {
    appointments: appointments || [],
    addAppointment,
    deleteAppointment,
  };
}
