"use client";

import { useState } from "react";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { useHistory } from "../hooks/useHistory";
import { useSettings } from "./Providers";

export default function Timer() {
  const { hours, minutes, seconds, isRunning, start, pause, reset, setDuration, currentTitle, setTitle } = useTimerEngine();
  const { history, clearHistory } = useHistory();
  const { t } = useSettings();
  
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
      <section className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center">
        
        {/* Task Title Input */}
        <input
          type="text"
          value={currentTitle}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("typeYourName")}
          className="w-full bg-transparent border-b border-border text-center text-sm text-muted pb-2 mb-6 focus:outline-none focus:border-primary transition-colors"
        />

        <div className="text-7xl font-bold tracking-widest mb-6 font-mono text-foreground">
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
                  className="flex-1 bg-input border border-border py-2 rounded-xl text-xs font-semibold text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            
            <form onSubmit={handleCustomTimeSubmit} className="flex gap-2 w-full">
              <div className="flex flex-1 gap-2">
                <input 
                  type="number" min="0" max="99" value={inputH} onChange={(e) => setInputH(e.target.value)}
                  placeholder={t("hours")}
                  className="w-full bg-input border border-border rounded-xl text-center py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                />
                <span className="text-muted self-center font-bold">:</span>
                <input 
                  type="number" min="0" max="59" value={inputM} onChange={(e) => setInputM(e.target.value)}
                  placeholder={t("minutes")}
                  className="w-full bg-input border border-border rounded-xl text-center py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                />
                <span className="text-muted self-center font-bold">:</span>
                <input 
                  type="number" min="0" max="59" value={inputS} onChange={(e) => setInputS(e.target.value)}
                  placeholder={t("seconds")}
                  className="w-full bg-input border border-border rounded-xl text-center py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              <button 
                type="submit"
                disabled={(!inputH && !inputM && !inputS)}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 shrink-0 hover:opacity-90"
              >
                {t("apply")}
              </button>
            </form>
          </div>
        )}

        <div className="flex gap-4 w-full">
          <button
            onClick={isRunning ? pause : start}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
              isRunning ? "bg-active text-active-foreground" : "bg-primary text-primary-foreground hover:opacity-90"
            }`}
          >
            {isRunning ? t("pause") : t("start")}
          </button>
          <button
            onClick={() => reset()}
            className="flex-1 py-3 rounded-xl font-semibold text-sm bg-input border border-border text-foreground hover:bg-border"
          >
            {t("reset")}
          </button>
        </div>
      </section>

      {/* History Log */}
      <section className="bg-card border border-border rounded-2xl p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-muted tracking-wider">{t("history")}</h3>
          {history.length > 0 && (
            <button onClick={clearHistory} className="text-xs text-red-500 hover:text-red-600">
              {t("clearAll")}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {history.map((session) => {
            const mins = Math.floor(session.duration / 60);
            const date = new Date(session.completedAt);
            const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateString = date.toLocaleDateString();
            const sessionName = session.title ? session.title : t("focusSession");
            
            return (
              <div key={session.id} className="flex justify-between items-center bg-input p-3 rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🎓</span>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-foreground truncate max-w-[150px]">{sessionName}</span>
                    <span className="text-[10px] text-muted">{mins}m</span>
                  </div>
                </div>
                <div className="flex flex-col items-end text-xs text-muted shrink-0">
                  <span>{timeString}</span>
                  <span>{dateString}</span>
                </div>
              </div>
            );
          })}
          {history.length === 0 && (
            <p className="text-xs text-muted text-center py-4">{t("noSessions")}</p>
          )}
        </div>
      </section>
    </div>
  );
}
