import { FollowUp } from "../storage/db";

export type TaskSection = "overdue" | "today" | "tomorrow" | "thisWeek" | "later" | "noDate";

/**
 * Returns the date string in local timezone YYYY-MM-DD format
 */
export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a local Date object at midnight
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

/**
 * Gets the Monday of the week for a given date
 */
export function getStartOfWeek(d: Date): Date {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay(); // 0 is Sunday, 1 is Monday
  const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
  return new Date(date.setDate(diff));
}

/**
 * Gets the Sunday of the week for a given date
 */
export function getEndOfWeek(d: Date): Date {
  const start = getStartOfWeek(d);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Determines the section for a task based on its dueDate
 */
export function getTaskSection(task: FollowUp): TaskSection {
  if (!task.dueDate) return "noDate";

  const todayStr = getLocalDateString(new Date());
  const todayDate = parseLocalDate(todayStr);
  
  const tomorrowDate = new Date(todayDate);
  tomorrowDate.setDate(todayDate.getDate() + 1);
  const tomorrowStr = getLocalDateString(tomorrowDate);

  // If completed, it can be anywhere EXCEPT overdue
  // Completed tasks stay in their original bucket (today, tomorrow, thisWeek, etc.)
  // But if it's strictly in the past, it shouldn't be overdue if completed.
  // Actually, past completed tasks shouldn't be overdue, maybe just "later" or "noDate" or they stay where they are?
  // User spec: "المهمة المكتملة التي كان تاريخها قديمًا لا يجب أن تظهر كـ Overdue."
  // If it's completed and old, we can put it in "noDate" or just keep it in "thisWeek" if it belongs there, or "later" if not.
  // Let's create a rule: if it's past today, and completed, we can put it in a separate completed section or leave it. 
  // Let's put completed past tasks in "thisWeek" if they belong there, else "noDate".

  if (task.dueDate < todayStr && !task.done) {
    return "overdue";
  }
  
  if (task.dueDate === todayStr) {
    return "today";
  }
  
  if (task.dueDate === tomorrowStr) {
    return "tomorrow";
  }

  const taskDate = parseLocalDate(task.dueDate);
  const startOfWeek = getStartOfWeek(todayDate);
  const endOfWeek = getEndOfWeek(todayDate);
  
  // If it's old and completed, it might fall here
  if (taskDate < todayDate && task.done) {
    // It's old and done. Put it in noDate so it's out of the way, or keep it if within week.
    if (taskDate >= startOfWeek) {
       return "thisWeek";
    }
    return "noDate"; // Or some "completed past" section
  }

  if (taskDate >= startOfWeek && taskDate <= endOfWeek) {
    return "thisWeek";
  }

  return "later";
}
