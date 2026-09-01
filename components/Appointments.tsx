"use client";

import { useState } from "react";
import { useAppointments } from "../hooks/useAppointments";

export default function Appointments() {
  const { appointments, addAppointment, deleteAppointment } = useAppointments();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState("12:00");
  const [location, setLocation] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && date && time) {
      addAppointment(title.trim(), date, time, location.trim());
      setTitle("");
      setLocation("");
    }
  };

  return (
    <section className="flex flex-col gap-4">
      {/* نموذج الإضافة */}
      <form onSubmit={handleAdd} className="bg-[#141414] border border-[#222] rounded-2xl p-4 flex flex-col gap-3">
        <input 
          type="text" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان الموعد (مثال: محاضرة)..."
          className="bg-[#1A1A1A] border border-[#333] rounded-xl px-4 py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500 w-full"
        />
        <div className="flex gap-2">
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 bg-[#1A1A1A] border border-[#333] rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500"
          />
          <input 
            type="time" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="flex-1 bg-[#1A1A1A] border border-[#333] rounded-xl px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500"
          />
        </div>
        <input 
          type="text" 
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="المكان (مثال: القاعة 4)..."
          className="bg-[#1A1A1A] border border-[#333] rounded-xl px-4 py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500 w-full"
        />
        <button 
          type="submit"
          disabled={!title.trim() || !date || !time}
          className="bg-white text-black px-4 py-2 mt-1 rounded-xl text-sm font-semibold disabled:opacity-50 w-full"
        >
          Add Appointment
        </button>
      </form>

      {/* قائمة المواعيد */}
      <div className="flex flex-col gap-3">
        {appointments.map((apt) => (
          <div key={apt.id} className="bg-[#141414] border border-[#222] rounded-2xl p-4 relative">
            <button 
              onClick={() => deleteAppointment(apt.id!)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-500 w-6 h-6 flex items-center justify-center rounded-full bg-[#1A1A1A]"
              aria-label="Delete appointment"
            >
              ✕
            </button>
            <h4 className="text-base font-semibold text-white mb-2 pr-8">{apt.title}</h4>
            <div className="flex flex-col gap-1 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <span>📅</span> {apt.date}
              </div>
              <div className="flex items-center gap-2">
                <span>⏰</span> {apt.time}
              </div>
              {apt.location && (
                <div className="flex items-center gap-2">
                  <span>📍</span> {apt.location}
                </div>
              )}
            </div>
          </div>
        ))}
        {appointments.length === 0 && (
          <p className="text-xs text-gray-500 text-center py-6">لا توجد مواعيد في الأجندة</p>
        )}
      </div>
    </section>
  );
}
