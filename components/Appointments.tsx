"use client";

import { useState } from "react";
import { useAppointments } from "../hooks/useAppointments";
import { useSettings } from "./Providers";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { IconButton } from "./ui/IconButton";
import { Trash2, Clock, MapPin, Bell, Calendar as CalendarIcon, Plus, X } from "lucide-react";
import { getLocalDateString } from "../lib/utils/taskDate";

export default function Appointments() {
  const { appointments, addAppointment, deleteAppointment } = useAppointments();
  const { t, language } = useSettings();

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(getLocalDateString());
  const [time, setTime] = useState("10:00");
  const [location, setLocation] = useState("");
  const [alertBefore, setAlertBefore] = useState(15);

  const todayStr = getLocalDateString();

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time.trim()) return;
    await addAppointment(title.trim(), date, time, location.trim(), alertBefore);
    setTitle("");
    setLocation("");
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Top Action Bar */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-foreground">
            {language === "ar" ? "قائمة المواعيد" : "Appointments List"}
          </span>
          <Badge variant="primary" size="sm">
            {appointments.length}
          </Badge>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAddForm(!showAddForm)}
          className="gap-1.5 text-xs font-bold"
        >
          {showAddForm ? <X size={14} /> : <Plus size={14} />}
          <span>{showAddForm ? (t("quickAddCancel") || "إلغاء") : (t("addAppointment") || "موعد جديد")}</span>
        </Button>
      </div>

      {/* Add Appointment Inline Form */}
      {showAddForm && (
        <Card elevated className="flex flex-col gap-3 p-4 bg-surface-elevated/90 border-primary/30 shadow-lg">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <CalendarIcon size={14} className="text-primary" /> {t("addAppointment")}
          </h4>
          <form onSubmit={handleCreateAppointment} className="flex flex-col gap-3">
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان الموعد أو المحاضرة..."
              className="w-full bg-input border border-border/70 rounded-xl p-2.5 text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-muted">التاريخ</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-input border border-border/70 rounded-xl p-2 text-xs text-foreground focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-muted">التوقيت</span>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-input border border-border/70 rounded-xl p-2 text-xs text-foreground focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="المكان أو القاعة..."
                className="bg-input border border-border/70 rounded-xl p-2 text-xs text-foreground placeholder:text-muted focus:outline-none"
              />
              <div className="flex items-center gap-2 bg-input border border-border/70 rounded-xl px-2.5 py-1.5">
                <Bell size={13} className="text-amber-400 shrink-0" />
                <span className="text-[11px] text-muted shrink-0">تنبيه قبل:</span>
                <select
                  value={alertBefore}
                  onChange={(e) => setAlertBefore(Number(e.target.value))}
                  className="bg-transparent text-xs text-foreground focus:outline-none flex-1"
                >
                  <option value={0} className="bg-surface text-foreground">بدون</option>
                  <option value={5} className="bg-surface text-foreground">5 د</option>
                  <option value={15} className="bg-surface text-foreground">15 د</option>
                  <option value={30} className="bg-surface text-foreground">30 د</option>
                  <option value={60} className="bg-surface text-foreground">1 س</option>
                </select>
              </div>
            </div>

            <Button type="submit" size="sm" disabled={!title.trim() || !time.trim()} className="font-bold mt-1">
              {t("add")}
            </Button>
          </form>
        </Card>
      )}

      {/* Appointments List */}
      <div className="flex flex-col gap-2.5">
        {appointments.map((apt) => {
          const isToday = apt.date === todayStr;
          return (
            <Card 
              key={apt.id} 
              className={`relative flex flex-col gap-2.5 p-3.5 rounded-2xl transition-all border ${
                isToday 
                  ? 'bg-surface/90 border-primary/30 shadow-sm' 
                  : 'bg-surface/70 border-border/60 hover:bg-surface-elevated/70'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xs font-bold text-foreground">{apt.title}</h3>
                  {isToday ? (
                    <Badge variant="success" size="sm">{t("today")}</Badge>
                  ) : (
                    <span className="text-[10px] text-muted font-mono">{apt.date}</span>
                  )}
                </div>
                <IconButton 
                  onClick={() => apt.id && deleteAppointment(apt.id)}
                  variant="ghost"
                  size="sm"
                  className="text-muted hover:text-danger -me-1 -mt-1"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </IconButton>
              </div>
              
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted">
                <div className="flex items-center gap-1 font-mono text-foreground font-semibold px-2 py-0.5 rounded-md bg-surface-elevated border border-border/50">
                  <Clock size={11} className="text-primary" />
                  <span>{apt.time}</span>
                </div>

                {apt.location && (
                  <div className="flex items-center gap-1 truncate max-w-[150px]">
                    <MapPin size={11} className="text-muted shrink-0" />
                    <span className="truncate">{apt.location}</span>
                  </div>
                )}

                {apt.alertBefore !== undefined && apt.alertBefore > 0 && (
                  <div className="flex items-center gap-1 text-amber-400 font-medium ms-auto">
                    <Bell size={11} />
                    <span>-{apt.alertBefore}m</span>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {appointments.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-surface-elevated flex items-center justify-center text-border mb-3">
            <CalendarIcon size={28} />
          </div>
          <p className="text-xs font-semibold text-muted">{t("agendaEmpty")}</p>
        </div>
      )}
    </div>
  );
}
