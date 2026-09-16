"use client";

import { useState } from "react";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { useSettings } from "./Providers";
import { Play, Pause, RotateCcw, SlidersHorizontal, Check, X, Plus, Minus } from "lucide-react";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";

export default function Timer() {
  const { 
    hours, 
    minutes, 
    seconds, 
    remaining, 
    initialDuration, 
    isRunning, 
    isCompleted,
    start, 
    pause, 
    reset, 
    setDuration, 
  } = useTimerEngine();
  const { t } = useSettings();
  
  const presets = [
    { label: "60", value: 3600 },
    { label: "45", value: 2700 },
    { label: "25", value: 1500 },
    { label: "15", value: 900 },
  ];

  const isPresetSelected = presets.some(p => p.value === initialDuration);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customHours, setCustomHours] = useState(Math.floor(initialDuration / 3600));
  const [customMinutes, setCustomMinutes] = useState(Math.floor((initialDuration % 3600) / 60));

  const handleOpenCustom = () => {
    if (isRunning) return;
    setCustomHours(Math.floor(initialDuration / 3600));
    setCustomMinutes(Math.floor((initialDuration % 3600) / 60) || 25);
    setIsCustomOpen(prev => !prev);
  };

  const handleApplyCustomTime = () => {
    const totalSecs = (Number(customHours) * 3600) + (Number(customMinutes) * 60);
    if (totalSecs > 0) {
      setDuration(totalSecs);
      setIsCustomOpen(false);
    }
  };

  // Circle dimensions
  const radius = 110;
  const stroke = 7;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  
  // Stroke dash offset calculation
  const strokeDashoffset = initialDuration > 0 
    ? circumference - (remaining / initialDuration) * circumference 
    : 0;

  const displayTime = hours === "00" 
    ? `${minutes}:${seconds}` 
    : `${hours}:${minutes}:${seconds}`;

  return (
    <div className="flex flex-col gap-4 w-full">
      <Card elevated className="flex flex-col items-center pt-5 pb-7 px-4 bg-surface/90 border-border/80 shadow-xl shadow-black/40">
        
        {/* Preset Selector Bar + Custom Button */}
        <div className="flex items-center gap-1.5 mb-5 w-full max-w-xs justify-center flex-wrap">
          {presets.map(preset => {
            const isSelected = initialDuration === preset.value;
            return (
              <button
                key={preset.value}
                onClick={() => {
                  if (!isRunning) {
                    setIsCustomOpen(false);
                    setDuration(preset.value);
                  }
                }}
                disabled={isRunning}
                className={`flex-1 min-w-[50px] py-1.5 px-1.5 rounded-xl text-xs font-semibold transition-all duration-200 text-center ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-[0_2px_10px_rgba(46,131,226,0.35)] scale-[1.02]'
                    : 'bg-surface-elevated/80 border border-border/60 text-foreground-secondary hover:text-foreground hover:bg-surface-elevated'
                } ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className="font-mono text-xs">{preset.label}</span>
                <span className="text-[10px] ms-0.5 opacity-80">{t("minutes") || "د"}</span>
              </button>
            );
          })}

          {/* Custom Time Toggle Button */}
          <button
            onClick={handleOpenCustom}
            disabled={isRunning}
            title={t("setTimerManually") || "تحديد الوقت يدوياً"}
            className={`flex-1 min-w-[58px] py-1.5 px-1.5 rounded-xl text-xs font-semibold transition-all duration-200 text-center flex items-center justify-center gap-1 ${
              !isPresetSelected || isCustomOpen
                ? 'bg-primary text-primary-foreground shadow-[0_2px_10px_rgba(46,131,226,0.35)] scale-[1.02]'
                : 'bg-surface-elevated/80 border border-border/60 text-foreground-secondary hover:text-foreground hover:bg-surface-elevated'
            } ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <SlidersHorizontal size={11} />
            <span className="font-mono text-xs">
              {!isPresetSelected ? `${Math.round(initialDuration / 60)}` : (t("custom") || "مخصص")}
            </span>
          </button>
        </div>

        {/* Custom Time Selection Card */}
        {isCustomOpen && (
          <div className="w-full max-w-xs mb-5 p-4 rounded-2xl bg-surface-elevated/95 border border-primary/40 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <SlidersHorizontal size={14} className="text-primary" />
                <span>{t("setTimerManually") || "تحديد الوقت يدوياً"}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsCustomOpen(false)}
                className="p-1 text-muted hover:text-foreground rounded-lg transition-colors"
                aria-label="Close"
              >
                <X size={15} />
              </button>
            </div>

            {/* Hours & Minutes inputs */}
            <div className="flex items-center justify-center gap-3">
              {/* Hours */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center border border-border rounded-xl bg-surface p-1">
                  <button
                    type="button"
                    onClick={() => setCustomHours(h => Math.max(0, h - 1))}
                    className="w-7 h-7 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors"
                  >
                    <Minus size={13} />
                  </button>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    value={customHours}
                    onChange={(e) => setCustomHours(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                    className="w-9 text-center font-mono font-bold text-base bg-transparent text-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomHours(h => Math.min(12, h + 1))}
                    className="w-7 h-7 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors"
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <span className="text-[10px] text-muted font-medium">{t("hours") || "ساعات"}</span>
              </div>

              <span className="text-xl font-mono font-bold text-muted pb-4">:</span>

              {/* Minutes */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center border border-border rounded-xl bg-surface p-1">
                  <button
                    type="button"
                    onClick={() => setCustomMinutes(m => Math.max(0, m - 5))}
                    className="w-7 h-7 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors"
                  >
                    <Minus size={13} />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="59"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                    className="w-9 text-center font-mono font-bold text-base bg-transparent text-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomMinutes(m => Math.min(59, m + 5))}
                    className="w-7 h-7 flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors"
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <span className="text-[10px] text-muted font-medium">{t("minutes") || "دقائق"}</span>
              </div>
            </div>

            {/* Quick increment chips */}
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {[10, 20, 30, 50, 90].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    setCustomHours(Math.floor(mins / 60));
                    setCustomMinutes(mins % 60);
                  }}
                  className="px-2 py-1 rounded-lg bg-surface border border-border/70 text-[11px] font-mono text-muted hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  {mins} {t("minutes") || "د"}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1 border-t border-border/50">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsCustomOpen(false)}
                className="flex-1 py-1.5 text-xs"
              >
                {t("cancel") || "إلغاء"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApplyCustomTime}
                className="flex-1 py-1.5 text-xs flex items-center justify-center gap-1"
              >
                <Check size={14} />
                <span>{t("apply") || "تطبيق"}</span>
              </Button>
            </div>
          </div>
        )}

        {/* Circular Countdown Display */}
        <div className="relative flex items-center justify-center mb-6">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="transform -rotate-90 drop-shadow-[0_0_12px_rgba(46,131,226,0.15)]"
          >
            {/* Background track */}
            <circle
              stroke="currentColor"
              className="text-border/60"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Progress track */}
            <circle
              stroke="var(--color-primary)"
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={`${circumference} ${circumference}`}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              className="transition-all duration-700 ease-linear"
            />
          </svg>

          {/* Center Info */}
          <div className="absolute flex flex-col items-center justify-center text-center z-10">
            <span className="text-[11px] font-medium text-muted tracking-wider mb-0.5">
              {t("focusSession") || "وقت التركيز"}
            </span>
            <button
              type="button"
              onClick={handleOpenCustom}
              disabled={isRunning}
              className={`text-4xl sm:text-5xl font-extrabold tracking-tight font-mono text-foreground transition-all duration-200 ${
                !isRunning 
                  ? 'hover:text-primary hover:scale-105 cursor-pointer' 
                  : 'cursor-default'
              }`}
              title={!isRunning ? (t("setTimerManually") || "تحديد الوقت يدوياً") : undefined}
            >
              {displayTime}
            </button>
            <div className="flex items-center gap-1.5 mt-2">
              <span className={`w-2 h-2 rounded-full ${
                isRunning 
                  ? 'bg-primary animate-ping' 
                  : isCompleted 
                  ? 'bg-emerald-500' 
                  : 'bg-muted/60'
              }`} />
              <span className="text-[10px] text-foreground-secondary font-medium">
                {isRunning ? "جارِ التركيز..." : isCompleted ? "اكتملت الجلسة!" : "بانتظار البدء"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 w-full max-w-xs px-2">
          <Button
            onClick={() => reset()}
            variant="secondary"
            className="py-3 px-4 rounded-xl text-xs font-bold text-foreground-secondary hover:text-foreground"
            title={t("reset") || "إعادة"}
          >
            <RotateCcw size={15} />
            <span>{t("reset") || "إعادة"}</span>
          </Button>

          <Button
            onClick={isRunning ? pause : start}
            variant="primary"
            className="flex-1 py-3 px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(46,131,226,0.35)]"
          >
            {isRunning ? (
              <>
                <Pause size={17} fill="currentColor" />
                <span>{t("pause") || "إيقاف"}</span>
              </>
            ) : (
              <>
                <Play size={17} fill="currentColor" className="ms-0.5" />
                <span>{t("start") || "ابدأ"}</span>
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
