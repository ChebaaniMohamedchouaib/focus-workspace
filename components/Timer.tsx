"use client";

import { useTimerEngine } from "../hooks/useTimerEngine";
import { useSettings } from "./Providers";
import { Play, Pause, RotateCcw } from "lucide-react";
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
        
        {/* Preset Selector Bar */}
        <div className="flex items-center gap-2 mb-6 w-full max-w-xs justify-center">
          {presets.map(preset => {
            const isSelected = initialDuration === preset.value;
            return (
              <button
                key={preset.value}
                onClick={() => !isRunning && setDuration(preset.value)}
                disabled={isRunning}
                className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold transition-all duration-200 text-center ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-[0_2px_10px_rgba(46,131,226,0.35)] scale-[1.02]'
                    : 'bg-surface-elevated/80 border border-border/60 text-foreground-secondary hover:text-foreground hover:bg-surface-elevated'
                } ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className="font-mono text-xs">{preset.label}</span>
                <span className="text-[10px] ms-1 opacity-80">{t("minutes") || "د"}</span>
              </button>
            );
          })}
        </div>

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
          <div className="absolute flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-[11px] font-medium text-muted tracking-wider mb-0.5">
              {t("focusSession") || "وقت التركيز"}
            </span>
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono text-foreground">
              {displayTime}
            </div>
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
