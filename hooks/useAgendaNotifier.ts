import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage/db';
import { useSettings } from '../components/Providers';

export function useAgendaNotifier() {
  const { t } = useSettings();
  const appointments = useLiveQuery(() => db.appointments.toArray());

  useEffect(() => {
    if (!appointments) return;

    const interval = setInterval(() => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;

      appointments.forEach(async (apt) => {
        // Calculate alert time
        const alertMins = apt.alertBefore || 0;
        const [aptHours, aptMins] = apt.time.split(':').map(Number);
        
        let targetMins = aptMins - alertMins;
        let targetHours = aptHours;
        
        if (targetMins < 0) {
          targetMins += 60;
          targetHours -= 1;
        }
        if (targetHours < 0) {
          targetHours += 24; // Previous day technically, but assuming same day for simplicity since date is fixed to today right now.
        }
        
        const targetTimeStr = `${targetHours.toString().padStart(2, '0')}:${targetMins.toString().padStart(2, '0')}`;

        // If the calculated alert time is exactly now and hasn't been notified yet
        if (apt.date === today && targetTimeStr === currentTime && !apt.notified) {
          
          if (Notification.permission === 'granted') {
            try {
              // Mark it as notified FIRST to prevent multiple triggers if something fails
              await db.appointments.update(apt.id!, { notified: true });
              
              new Notification(t("agendaNotificationTitle"), {
                body: apt.title + (apt.location ? ` - ${apt.location}` : ""),
                icon: '/icon-192x192.png',
                vibrate: [200, 100, 200, 100, 200]
              } as any);
            } catch (err) {
              console.error("Failed to send agenda notification", err);
            }
          }
        }
      });
    }, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, [appointments, t]);
}
