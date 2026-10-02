"use client";

import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/storage/db';
import { Bell, Search, User, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import { requestNotificationPermission, sendLocalNotification } from '../../utils/notifications';

interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  rightAction?: React.ReactNode;
  showUserGreeting?: boolean;
}

export function PageHeader({
  title,
  subtitle,
  badge,
  rightAction,
  showUserGreeting = false,
}: PageHeaderProps) {
  const usernameSetting = useLiveQuery(() => db.settings.get('username'));
  const username = usernameSetting?.value || "";

  // Derive initials for avatar
  const getInitials = (name: string) => {
    if (!name) return "م.ش";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2);
    return `${parts[0][0]}.${parts[1][0]}`;
  };

  return (
    <header className="flex flex-col gap-3 pt-2 pb-2">
      {/* Top Bar: Profile / Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar with status indicator */}
          <Link href="/settings" className="relative group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary/30 to-surface-elevated border border-primary/40 flex items-center justify-center text-xs font-bold text-foreground transition-transform group-hover:scale-105 group-active:scale-95 shadow-sm">
              {username ? getInitials(username) : <User size={16} className="text-primary" />}
            </div>
            <span className="absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
          </Link>

          {/* Greeting or Section Title */}
          <div className="flex flex-col">
            {showUserGreeting ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-foreground-secondary font-medium">مساحة التركيز :</span>
                <span className="text-xs font-bold text-foreground">
                  {username ? `أهلاً، ${username}` : 'أهلاً بك'}
                </span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-foreground tracking-tight">{title}</h1>
                {badge}
              </div>
            )}
            {subtitle && (
              <p className="text-[11px] text-muted line-clamp-1">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Action icons on opposite side */}
        <div className="flex items-center gap-1.5">
          {rightAction ? (
            rightAction
          ) : (
            <>
              <Link
                href="/help"
                aria-label="Help & Guide"
                title="دليل الاستخدام والمساعدة"
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
              >
                <HelpCircle size={17} />
              </Link>
              <button 
                type="button"
                aria-label="Search" 
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
              >
                <Search size={16} />
              </button>
              <Link 
                href="/agenda"
                aria-label="Notifications"
                onClick={async (e) => {
                  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'granted') {
                    e.preventDefault();
                    const granted = await requestNotificationPermission();
                    if (granted) {
                      await sendLocalNotification(
                        "تم تفعيل الإشعارات بنجاح 🔔",
                        "ستصلك تنبيهات عند اكتمال جلسات التركيز والمواعيد."
                      );
                    }
                  }
                }}
                className="relative w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated transition-colors"
              >
                <Bell size={16} />
                <span className="absolute top-1.5 end-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
