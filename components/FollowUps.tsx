"use client";

import { useState } from "react";
import { useFollowUps } from "../hooks/useFollowUps";

export default function FollowUps() {
  const { followUps, addFollowUp, toggleFollowUp, deleteFollowUp } = useFollowUps();
  const [newTask, setNewTask] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      addFollowUp(newTask.trim());
      setNewTask("");
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xs font-bold text-gray-400 tracking-wider">FOLLOW-UP</h3>
      
      <form onSubmit={handleAdd} className="flex gap-2">
        <input 
          type="text" 
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="إضافة مهمة جديدة..."
          className="flex-1 bg-[#141414] border border-[#222] rounded-xl px-4 py-2 text-sm text-gray-200 focus:outline-none focus:border-gray-500"
        />
        <button 
          type="submit"
          disabled={!newTask.trim()}
          className="bg-white text-black px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
        >
          Add
        </button>
      </form>

      <div className="bg-[#141414] border border-[#222] rounded-2xl p-4 flex flex-col gap-3">
        {followUps.map((task) => (
          <div key={task.id} className="flex items-center justify-between gap-3 border-b border-[#222] pb-2 last:border-0 last:pb-0">
            <button
              onClick={() => toggleFollowUp(task.id!, task.done)}
              className="flex items-center gap-4 text-left flex-1 py-1"
            >
              <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${task.done ? "bg-white border-white" : "border-gray-500"}`}>
                {task.done && <span className="text-black text-sm font-bold">✓</span>}
              </div>
              <span className={`text-sm ${task.done ? "text-gray-500 line-through" : "text-gray-200"}`}>
                {task.text}
              </span>
            </button>
            <button 
              onClick={() => deleteFollowUp(task.id!)}
              className="text-gray-500 hover:text-red-500 shrink-0 px-2"
              aria-label="Delete task"
            >
              ✕
            </button>
          </div>
        ))}
        {followUps.length === 0 && (
          <p className="text-xs text-gray-500 text-center py-2">لا توجد مهام حالياً</p>
        )}
      </div>
    </section>
  );
}
