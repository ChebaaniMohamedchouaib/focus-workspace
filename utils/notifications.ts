// utils/notifications.ts

export type NotificationPermissionStatus = "granted" | "denied" | "default" | "unsupported";

/**
 * Checks if Notification API is supported
 */
export const isNotificationSupported = (): boolean => {
  return typeof window !== "undefined" && "Notification" in window;
};

/**
 * Gets current notification permission status safely
 */
export const getNotificationPermission = (): NotificationPermissionStatus => {
  if (!isNotificationSupported()) return "unsupported";
  return Notification.permission;
};

/**
 * Requests permission to show notifications.
 * Must be triggered by a user action (button click).
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!isNotificationSupported()) {
    console.warn("هذا المتصفح لا يدعم الإشعارات.");
    return false;
  }
  try {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  } catch (err) {
    console.error("Error requesting notification permission:", err);
    return false;
  }
};

/**
 * Plays a pleasant, offline notification chime via Web Audio API
 */
export const playNotificationChime = () => {
  try {
    const AudioContextClass =
      window.AudioContext ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // First tone: 587.33 Hz (D5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.45);

    // Second tone: 880 Hz (A5) - sweet harmonic resolution
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.14);
    gain2.gain.setValueAtTime(0.3, now + 0.14);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.14);
    osc2.stop(now + 0.75);
  } catch (err) {
    console.warn("Audio chime could not play:", err);
  }
};

/**
 * Sends a local notification using ServiceWorkerRegistration (mobile Android / PWA friendly)
 * with graceful fallback to standard Notification, audio chime, and in-app toast event.
 */
export const sendLocalNotification = async (
  title: string,
  body: string,
  options: { playSound?: boolean; icon?: string; tag?: string } = {}
) => {
  const { playSound = true, icon = "/icon-192x192.png", tag = "focus-workspace-notification" } = options;

  // 1. Play audio chime
  if (playSound) {
    playNotificationChime();
  }

  // 2. Dispatch in-app notification event for floating banner
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("in-app-notification", {
        detail: { title, body, icon },
      })
    );
  }

  // 3. Trigger OS / Browser notification if permission granted
  if (isNotificationSupported() && Notification.permission === "granted") {
    // Priority: ServiceWorker registration (Required for Chrome on Android / mobile PWAs)
    if ("serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration && "showNotification" in registration) {
          await registration.showNotification(title, {
            body,
            icon,
            badge: icon,
            vibrate: [200, 100, 200],
            tag,
          } as unknown as NotificationOptions);
          return;
        }
      } catch (swErr) {
        console.warn("ServiceWorker showNotification failed, trying standard Notification:", swErr);
      }
    }

    // Fallback: window.Notification (Desktop browsers)
    try {
      new Notification(title, {
        body,
        icon,
        tag,
      } as NotificationOptions);
    } catch (notifErr) {
      console.warn("Standard Notification constructor failed:", notifErr);
    }
  }
};
