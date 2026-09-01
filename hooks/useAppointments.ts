import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';

export function useAppointments() {
  const appointments = useLiveQuery(() => db.appointments.orderBy('date').toArray());

  const addAppointment = async (title: string, date: string, time: string, location: string) => {
    await db.appointments.add({ title, date, time, location });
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
