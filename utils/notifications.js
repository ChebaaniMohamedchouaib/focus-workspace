// utils/notifications.js
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log("هذا المتصفح لا يدعم الإشعارات.");
    return false;
  }
  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

export const sendLocalNotification = (title, body) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/icon-192x192.png',
      vibrate: [200, 100, 200]
    });
  }
};