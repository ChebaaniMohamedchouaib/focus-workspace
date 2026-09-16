"use client";

import React, { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";

interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
}

export function NotificationToast() {
  const [notification, setNotification] = useState<NotificationPayload | null>(null);

  useEffect(() => {
    const handleNotification = (event: Event) => {
      const customEvent = event as CustomEvent<NotificationPayload>;
      if (customEvent.detail) {
        setNotification(customEvent.detail);
      }
    };

    window.addEventListener("in-app-notification", handleNotification);
    return () => {
      window.removeEventListener("in-app-notification", handleNotification);
    };
  }, []);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 5500);

    return () => clearTimeout(timer);
  }, [notification]);

  if (!notification) return null;

  return (
    <aside 
      aria-label="Notification"
      className="fixed top-4 left-4 right-4 max-w-md mx-auto z-50 animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-auto"
    >
      <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-surface-elevated/95 backdrop-blur-xl border border-primary/40 shadow-2xl shadow-black/60 text-foreground">
        <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0 mt-0.5 animate-pulse">
          <Bell size={20} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-foreground leading-tight truncate">
            {notification.title}
          </h4>
          <p className="text-xs text-muted mt-1 leading-relaxed line-clamp-2">
            {notification.body}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNotification(null)}
          aria-label="Close notification"
          className="p-1 rounded-lg text-muted hover:text-foreground hover:bg-surface transition-colors shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    </aside>
  );
}
