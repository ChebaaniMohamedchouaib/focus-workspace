"use client";

import { useState } from "react";
import { useAppointments } from "../hooks/useAppointments";
import { useSettings } from "./Providers";

export default function Appointments() {
  const { appointments, addAppointment, deleteAppointment } = useAppointments();
  const { t, language } = useSettings();
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [alertBefore, setAlertBefore] = useState(0);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time.trim()) return;
    const todayDate = new Date().toISOString().split('T')[0];
    await addAppointment(title, todayDate, time, location, alertBefore);
    setTitle("");
    setTime("");
    setLocation("");
    setAlertBefore(0);
  };

  return (
    <div className="p-5 flex flex-col gap-6 pb-24 w-full">
      <form onSubmit={handleAdd} className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3">
        <input 
          type="text" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("addAppointment")}
          className="bg-input border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
        />
        <div className="flex gap-2 w-full">
          <input 
            type="time" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="flex-1 bg-input border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
          />
          <input 
            type="text" 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t("location")}
            className="flex-1 bg-input border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <label className="text-xs text-muted font-medium whitespace-nowrap">{t("alertMe")}:</label>
          <input 
            type="number" 
            min="0"
            max="1440"
            value={alertBefore === 0 ? "" : alertBefore}
            onChange={(e) => setAlertBefore(Number(e.target.value) || 0)}
            placeholder="0"
            className="w-20 bg-input border border-border rounded-xl px-3 py-2 text-sm text-center text-foreground focus:outline-none focus:border-primary"
          />
          <span className="text-xs text-muted font-medium">{t("minsBefore")}</span>
        </div>

        <button 
          type="submit"
          disabled={!title.trim() || !time.trim()}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition-opacity w-full mt-2"
        >
          {t("add")}
        </button>
      </form>

      <div className="flex flex-col gap-3">
        {appointments.map((apt) => {
          return (
            <div key={apt.id} className="bg-card border border-border rounded-2xl p-4 relative">
              <button 
                onClick={() => apt.id && deleteAppointment(apt.id)}
                className="absolute top-4 right-4 text-muted hover:text-red-500 w-6 h-6 flex items-center justify-center rounded-full bg-input transition-colors"
                title="Delete"
              >
                ×
              </button>
              <div className="flex flex-col gap-2 pr-8">
                <span className="text-sm font-semibold text-foreground">{apt.title}</span>
                <div className="flex items-center gap-3 text-xs text-muted flex-wrap">
                  <span className="flex items-center gap-1">
                    🕒 {apt.time}
                  </span>
                  <span className="flex items-center gap-1">
                    📅 {t("today")}
                  </span>
                  {apt.location && (
                    <span className="flex items-center gap-1 truncate max-w-[120px]">
                      📍 {apt.location}
                    </span>
                  )}
                  {apt.alertBefore !== undefined && apt.alertBefore > 0 && (
                    <span className="flex items-center gap-1 text-primary">
                      🔔 -{apt.alertBefore}m
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {appointments.length === 0 && (
          <p className="text-xs text-muted text-center py-4">{t("agendaEmpty")}</p>
        )}
      </div>
    </div>
  );
}
