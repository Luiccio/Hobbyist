import { compareISO, weekdayOf } from "./dates";
import type { DayRating, Habit, HabitLog, LogStatus } from "./types";

export function isHabitPlanned(habit: Habit, date: string): boolean {
  if (compareISO(date, habit.startDate) < 0) return false;
  return habit.weekdays.includes(weekdayOf(date));
}

export function logMap(logs: HabitLog[]): Map<string, HabitLog> {
  const map = new Map<string, HabitLog>();
  for (const log of logs) map.set(`${log.habitId}:${log.date}`, log);
  return map;
}

export function cellStatus(
  habit: Habit,
  date: string,
  today: string,
  logs: Map<string, HabitLog>,
): LogStatus | "off" | "future" {
  const log = logs.get(`${habit.id}:${date}`);
  if (log) return log.status;
  if (!isHabitPlanned(habit, date)) {
    return compareISO(date, habit.startDate) < 0 ? "off" : "off";
  }
  if (compareISO(date, today) > 0) return "ahead";
  if (compareISO(date, today) === 0) return "ahead";
  return "missed";
}

export function habitMonthStats(
  habit: Habit,
  dates: string[],
  today: string,
  logs: Map<string, HabitLog>,
): { percent: number; streak: number; planned: number; done: number } {
  let planned = 0;
  let done = 0;
  for (const date of dates) {
    if (compareISO(date, today) > 0) continue;
    if (!isHabitPlanned(habit, date)) continue;
    planned += 1;
    const status = logs.get(`${habit.id}:${date}`)?.status;
    if (status === "done" || status === "unplanned") done += 1;
  }

  let streak = 0;
  for (let i = dates.length - 1; i >= 0; i -= 1) {
    const date = dates[i];
    if (compareISO(date, today) > 0) continue;
    if (!isHabitPlanned(habit, date)) continue;
    const status = logs.get(`${habit.id}:${date}`)?.status;
    if (status === "done" || status === "unplanned") streak += 1;
    else if (compareISO(date, today) === 0 && !status) continue;
    else break;
  }

  return {
    percent: planned === 0 ? 0 : Math.round((done / planned) * 100),
    streak,
    planned,
    done,
  };
}

export function monthCompletion(
  habits: Habit[],
  dates: string[],
  today: string,
  logs: Map<string, HabitLog>,
): { percent: number; planned: number; done: number; missed: number; partial: number } {
  let planned = 0;
  let done = 0;
  let missed = 0;
  let partial = 0;
  for (const date of dates) {
    if (compareISO(date, today) > 0) continue;
    for (const habit of habits) {
      if (!isHabitPlanned(habit, date)) continue;
      planned += 1;
      const status = logs.get(`${habit.id}:${date}`)?.status;
      if (status === "done") done += 1;
      else if (status === "unplanned") {
        done += 1;
        partial += 1;
      } else if (compareISO(date, today) < 0 || status === "missed") {
        missed += 1;
      }
    }
  }
  return {
    percent: planned === 0 ? 0 : Math.round((done / planned) * 100),
    planned,
    done,
    missed,
    partial,
  };
}

export function dayPlanStats(
  habits: Habit[],
  date: string,
  logs: Map<string, HabitLog>,
): { planned: number; done: number } {
  let planned = 0;
  let done = 0;
  for (const habit of habits) {
    if (!isHabitPlanned(habit, date)) continue;
    planned += 1;
    const status = logs.get(`${habit.id}:${date}`)?.status;
    if (status === "done" || status === "unplanned") done += 1;
  }
  return { planned, done };
}

export function perfectDayStats(
  habits: Habit[],
  dates: string[],
  today: string,
  logs: Map<string, HabitLog>,
): { perfect: number; withPlan: number; streak: number } {
  let perfect = 0;
  let withPlan = 0;
  const flags: boolean[] = [];
  for (const date of dates) {
    if (compareISO(date, today) > 0) continue;
    const stats = dayPlanStats(habits, date, logs);
    if (stats.planned === 0) {
      flags.push(false);
      continue;
    }
    withPlan += 1;
    const isPerfect = stats.done === stats.planned;
    if (isPerfect) perfect += 1;
    flags.push(isPerfect);
  }

  let streak = 0;
  for (let i = flags.length - 1; i >= 0; i -= 1) {
    const date = dates[i];
    if (compareISO(date, today) > 0) continue;
    const stats = dayPlanStats(habits, date, logs);
    if (stats.planned === 0) continue;
    if (flags[i]) streak += 1;
    else if (compareISO(date, today) === 0 && stats.done < stats.planned) continue;
    else break;
  }

  return { perfect, withPlan, streak };
}

export function dayCompletionRatio(
  habits: Habit[],
  date: string,
  today: string,
  logs: Map<string, HabitLog>,
): number {
  if (compareISO(date, today) > 0) return 0;
  const stats = dayPlanStats(habits, date, logs);
  if (stats.planned === 0) return 0;
  return stats.done / stats.planned;
}

export function periodCompletion(
  habits: Habit[],
  dates: string[],
  today: string,
  logs: Map<string, HabitLog>,
  period: number,
): number {
  const size = Math.ceil(dates.length / 4);
  const slice = dates.filter((_, index) => Math.min(3, Math.floor(index / size)) === period);
  let planned = 0;
  let done = 0;
  for (const date of slice) {
    if (compareISO(date, today) > 0) continue;
    for (const habit of habits) {
      if (!isHabitPlanned(habit, date)) continue;
      planned += 1;
      const status = logs.get(`${habit.id}:${date}`)?.status;
      if (status === "done" || status === "unplanned") done += 1;
    }
  }
  return planned === 0 ? 0 : Math.round((done / planned) * 100);
}

export function ratingSummary(
  ratings: DayRating[],
  dates: string[],
  key: "mood" | "sleep",
): { average: number | null; rated: number; total: number; mode: number | null } {
  const byDate = new Map(ratings.map((item) => [item.date, item]));
  const values: number[] = [];
  for (const date of dates) {
    const value = byDate.get(date)?.[key];
    if (typeof value === "number") values.push(value);
  }
  if (values.length === 0) {
    return { average: null, rated: 0, total: dates.length, mode: null };
  }
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  let mode = values[0];
  let best = 0;
  for (const [value, count] of counts) {
    if (count > best || (count === best && value > mode)) {
      mode = value;
      best = count;
    }
  }
  return {
    average: Math.round(average * 10) / 10,
    rated: values.length,
    total: dates.length,
    mode,
  };
}

export function nextLogStatus(
  current: LogStatus | "off" | "future",
  isFuture: boolean,
): Exclude<LogStatus, "ahead"> | null {
  if (isFuture) {
    if (current === "done" || current === "unplanned") return null;
    return "done";
  }
  if (current === "ahead" || current === "future") return "done";
  if (current === "done") return "missed";
  if (current === "missed") return "unplanned";
  if (current === "unplanned") return "done";
  return "done";
}
