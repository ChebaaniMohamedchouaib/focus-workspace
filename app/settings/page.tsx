"use client";

import { useSettings } from "../../components/Providers";
import { Language } from "../../lib/i18n";
import { useState, useEffect, useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../lib/storage/db";

export default function SettingsPage() {
  const { t, theme, setTheme, language, setLanguage } = useSettings();
  
  const usernameSetting = useLiveQuery(() => db.settings.get('username'));
  const username = usernameSetting?.value || "";
  const [tempName, setTempName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (username) setTempName(username);
  }, [username]);

  const handleSaveName = async () => {
    if (tempName.trim()) {
      await db.settings.put({ key: 'username', value: tempName.trim() });
    } else {
      await db.settings.delete('username');
    }
  };

  const handleExport = async () => {
    try {
      const data = {
        appointments: await db.appointments.toArray(),
        notes: await db.notes.toArray(),
        tasks: await db.followUps.toArray(),
        history: await db.history.toArray(),
        settings: await db.settings.toArray(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `focus-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert(t("backupSuccess"));
    } catch (e) {
      console.error(e);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.appointments) await db.appointments.bulkPut(data.appointments);
        if (data.notes) await db.notes.bulkPut(data.notes);
        if (data.tasks) await db.followUps.bulkPut(data.tasks);
        if (data.history) await db.history.bulkPut(data.history);
        if (data.settings) await db.settings.bulkPut(data.settings);
        
        alert(t("restoreSuccess"));
        window.location.reload();
      } catch (err) {
        alert(t("restoreFailed"));
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClearData = async () => {
    if (confirm(t("confirmClearData"))) {
      await Promise.all([
        db.appointments.clear(),
        db.notes.clear(),
        db.followUps.clear(),
        db.history.clear(),
        db.settings.clear()
      ]);
      window.location.reload();
    }
  };

  return (
    <div className="p-5 flex flex-col gap-6 pb-24 w-full">
      <header>
        <h1 className="text-2xl font-bold text-foreground mb-1">
          {t("settingsTitle")}
        </h1>
        <p className="text-sm text-muted">{t("personalize")}</p>
      </header>

      <section className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
        {/* Username */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">{t("username")}</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder={t("typeYourName")}
              className="flex-1 bg-input border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
            />
            <button 
              onClick={handleSaveName}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              {t("save")}
            </button>
          </div>
        </div>

        <hr className="border-border my-2" />

        {/* Theme */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">{t("theme")}</label>
          <div className="flex gap-2">
            <button 
              onClick={() => setTheme('light')}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors border ${theme === 'light' ? 'bg-primary text-primary-foreground border-primary' : 'bg-input text-foreground border-border hover:bg-border'}`}
            >
              ☀️ {t("themeLight")}
            </button>
            <button 
              onClick={() => setTheme('dark')}
              className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors border ${theme === 'dark' ? 'bg-primary text-primary-foreground border-primary' : 'bg-input text-foreground border-border hover:bg-border'}`}
            >
              🌙 {t("themeDark")}
            </button>
          </div>
        </div>

        <hr className="border-border my-2" />

        {/* Language */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">{t("language")}</label>
          <div className="flex gap-2 flex-wrap">
            {(['ar', 'en', 'fr'] as Language[]).map((lang) => (
              <button 
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors border uppercase ${language === lang ? 'bg-primary text-primary-foreground border-primary' : 'bg-input text-foreground border-border hover:bg-border'}`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-foreground">{t("dataManagementTitle")}</h2>
        
        <div className="flex flex-col gap-3 mt-2">
          <button 
            onClick={handleExport}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-active text-active-foreground hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            💾 {t("exportBackup")}
          </button>
          
          <input 
            type="file" 
            accept=".json"
            ref={fileInputRef}
            onChange={handleImport}
            className="hidden"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-input text-foreground border border-border hover:bg-border transition-colors flex items-center justify-center gap-2"
          >
            📂 {t("importBackup")}
          </button>
          
          <button 
            onClick={handleClearData}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2 mt-4"
          >
            🗑️ {t("clearAllData")}
          </button>
        </div>
      </section>
    </div>
  );
}
