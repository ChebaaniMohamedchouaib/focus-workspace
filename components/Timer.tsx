"use client";

import { useState } from "react";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { useHistory } from "../hooks/useHistory";

export default function Timer() {
  const { hours, minutes, seconds, isRunning, start, pause, reset, setDuration, currentTitle, setTitle } = useTimerEngine();
  const { history, clearHistory } = useHistory();
  const [inputH, setInputH] = useState("");
  const [inputM, setInputM] = useState("");
  const [inputS, setInputS] = useState("");

  const handleCustomTimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseInt(inputH || "0", 10);
    const m = parseInt(inputM || "0", 10);
    const s = parseInt(inputS || "0", 10);
    const total = h * 3600 + m * 60 + s;
    if (total > 0) {
      setDuration(total);
      setInputH("");
      setInputM("");
      setInputS("");
    }
  };

  const presets = [
    { label: "15m", value: 900 },
    { label: "25m", value: 1500 },
    { label: "45m", value: 2700 },
    { label: "60m", value: 3600 },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <section className="bg-[#141414] border border-[#222] rounded-2xl p-6 flex flex-col items-center">
        
        {/* Task Title Input */}
        <input
          type="text"
          value={currentTitle}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="بماذا تقوم الآن؟ (مثال: دراسة الفيزياء)"
          className="w-full bg-transparent border-b border-[#333] text-center text-sm text-gray-300 pb-2 mb-6 focus:outline-none focus:border-white transition-colors"
        />

        <div className="text-7xl font-bold tracking-widest mb-6 font-mono">
          {hours === "00" ? `${minutes}:${seconds}` : `${hours}:${minutes}:${seconds}`}
        </div>
        
        {/* Preset Buttons & Custom Input - Only show when not running */}
        {!isRunning && (
          <div className="flex flex-col gap-3 w-full mb-6">
            <div className="flex gap-2 w-full">
              {presets.map(preset => (
                <button
                  key={preset.value}
                  onClick={() => setDuration(preset.value)}
                  className="flex-1 bg-[#1A1A1A] border border-[#333] py-2 rounded-xl text-xs font-semibold hover:bg-white hover:text-black transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            
            <form onSubmit={handleCustomTimeSubmit} className="flex gap-2 w-full">
              <div className="flex flex-1 gap-2">
                <input 
                  type="number" min="0" max="99" value={inputH} onChange={(e) => setInputH(e.target.value)}
                  placeholder="ساعات"
                  className="w-full bg-[#1A1A1A] border border-[#333] rounded-xl text-center py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500"
                />
                <span className="text-gray-500 self-center font-bold">:</span>
                <input 
                  type="number" min="0" max="59" value={inputM} onChange={(e) => setInputM(e.target.value)}
                  placeholder="دقائق"
                  className="w-full bg-[#1A1A1A] border border-[#333] rounded-xl text-center py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500"
                />
                <span className="text-gray-500 self-center font-bold">:</span>
                <input 
                  type="number" min="0" max="59" value={inputS} onChange={(e) => setInputS(e.target.value)}
                  placeholder="ثواني"
                  className="w-full bg-[#1A1A1A] border border-[#333] rounded-xl text-center py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500"
                />
              </div>
              <button 
                type="submit"
                disabled={(!inputH && !inputM && !inputS)}
                className="bg-white text-black px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 shrink-0"
              >
                تطبيق
              </button>
            </form>
          </div>
        )}

        <div className="flex gap-4 w-full">
          <button
            onClick={isRunning ? pause : start}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
              isRunning ? "bg-zinc-800 text-white" : "bg-white text-black"
            }`}
          >
            {isRunning ? "Pause" : "Start"}
          </button>
          <button
            onClick={() => reset()}
            className="flex-1 py-3 rounded-xl font-semibold text-sm bg-zinc-900 border border-zinc-800 text-white"
          >
            Reset
          </button>
        </div>
      </section>

      {/* History Log */}
      <section className="bg-[#141414] border border-[#222] rounded-2xl p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-gray-400 tracking-wider">HISTORY</h3>
          {history.length > 0 && (
            <button onClick={clearHistory} className="text-xs text-red-500 hover:text-red-400">
              Clear All
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {history.map((session) => {
            const mins = Math.floor(session.duration / 60);
            const date = new Date(session.completedAt);
            const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateString = date.toLocaleDateString();
            const sessionName = session.title ? session.title : "Focus Session";
            
            return (
              <div key={session.id} className="flex justify-between items-center bg-[#1A1A1A] p-3 rounded-xl border border-[#222]">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🎓</span>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold truncate max-w-[150px]">{sessionName}</span>
                    <span className="text-[10px] text-gray-500">{mins}m</span>
                  </div>
                </div>
                <div className="flex flex-col items-end text-xs text-gray-500 shrink-0">
                  <span>{timeString}</span>
                  <span>{dateString}</span>
                </div>
              </div>
            );
          })}
          {history.length === 0 && (
            <p className="text-xs text-gray-500 text-center py-4">لا توجد جلسات مكتملة حتى الآن</p>
          )}
        </div>
      </section>
    </div>
  );
}
