"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Target } from "lucide-react";
import { HabitDialog } from "./HabitDialog";
import { HabitIcon } from "./HabitIcon";
import { Sparkline } from "./Sparkline";
import {
  WEEKDAYS_SHORT,
  compareISO,
  formatMonthTitle,
  monthDates,
  periodIndex,
  plural,
  shiftMonth,
  PERIOD_COLORS,
} from "@/lib/dates";
import {
  cellStatus,
  dayCompletionRatio,
  habitMonthStats,
  logMap,
  monthCompletion,
  nextLogStatus,
  perfectDayStats,
  periodCompletion,
  ratingSummary,
} from "@/lib/metrics";
import { useAppStore, useDataset } from "@/lib/store";
import type { Habit, LogStatus } from "@/lib/types";

function Cell({
  status,
  color,
  today,
  goal,
  onClick,
}: {
  status: LogStatus | "off" | "future";
  color: string;
  today: boolean;
  goal: boolean;
  onClick: () => void;
}) {
  const base =
    "flex h-9 w-9 items-center justify-center rounded-[9px] text-[12px] font-semibold";
  let style: React.CSSProperties = { background: "#1a1a1d" };
  let content: React.ReactNode = null;

  if (status === "done") {
    style = { background: color, color: "#121214" };
    content = "✓";
  } else if (status === "unplanned" || status === "off") {
    style = {
      backgroundImage:
        "repeating-linear-gradient(135deg, #2a2a2e 0 2px, #1a1a1d 2px 5px)",
    };
  } else if (status === "missed") {
    content = <span className="text-[#71717a]">–</span>;
  } else if (status === "ahead") {
    style = { background: "#1a1a1d", boxShadow: "inset 0 0 0 1px #2f2f34" };
  }

  if (goal && status === "done") {
    style = { background: "#9b8cff", color: "#121214" };
    content = <Target size={14} />;
  }

  if (today) {
    style = { ...style, boxShadow: "0 0 0 2px #ff9f1a" };
  }

  return (
    <button type="button" onClick={onClick} className={base} style={style} aria-label="Отметка">
      {content}
    </button>
  );
}

export function HabitsScreen({ view }: { view: "month" | "today" }) {
  const data = useDataset();
  const today = useAppStore((state) => state.today)();
  const viewYear = useAppStore((state) => state.viewYear);
  const viewMonth = useAppStore((state) => state.viewMonth);
  const setViewMonth = useAppStore((state) => state.setViewMonth);
  const setLog = useAppStore((state) => state.setLog);
  const setRating = useAppStore((state) => state.setRating);
  const addHabit = useAppStore((state) => state.addHabit);
  const updateHabit = useAppStore((state) => state.updateHabit);
  const removeHabit = useAppStore((state) => state.removeHabit);

  const [dialog, setDialog] = useState<Habit | "new" | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const todayHeadRef = useRef<HTMLDivElement>(null);

  const dates = useMemo(() => monthDates(viewYear, viewMonth), [viewYear, viewMonth]);
  const logs = useMemo(() => logMap(data.logs), [data.logs]);
  const monthStats = monthCompletion(data.habits, dates, today, logs);
  const perfect = perfectDayStats(data.habits, dates, today, logs);
  const elapsedDates = dates.filter((date) => compareISO(date, today) <= 0);
  const mood = ratingSummary(data.ratings, elapsedDates, "mood");
  const sleep = ratingSummary(data.ratings, elapsedDates, "sleep");
  const ratingByDate = useMemo(
    () => new Map(data.ratings.map((item) => [item.date, item])),
    [data.ratings],
  );
  const todayRating = ratingByDate.get(today);

  const perfectLabel = `${perfect.perfect} ${plural(
    perfect.perfect,
    "идеальный день",
    "идеальных дня",
    "идеальных дней",
  )}`;

  const cycle = (habit: Habit, date: string) => {
    const status = cellStatus(habit, date, today, logs);
    if (status === "off") return;
    const next = nextLogStatus(status, compareISO(date, today) > 0);
    setLog(habit.id, date, next);
  };

  useEffect(() => {
    if (view !== "month") return;
    const grid = gridRef.current;
    const head = todayHeadRef.current;
    if (!grid) return;
    if (!head || !dates.includes(today)) {
      grid.scrollLeft = 0;
      return;
    }
    const names = grid.querySelector<HTMLElement>("[data-habit-names]");
    const stickyWidth = names?.offsetWidth ?? 0;
    const gridBox = grid.getBoundingClientRect();
    const headBox = head.getBoundingClientRect();
    grid.scrollLeft += headBox.left - gridBox.left - stickyWidth + 2;
  }, [dates, today, view, viewMonth, viewYear, data.habits.length]);

  return (
    <div className="px-4 py-5 min-[801px]:px-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-sm text-[#8e8e93]">Выполнено за месяц</div>
          <div className="mt-1 text-5xl font-semibold tracking-tight text-white">
            {monthStats.percent}
            <span className="text-3xl text-[#a1a1aa]">%</span>
          </div>
          <div className="mt-1 text-sm text-[#a1a1aa]">{perfectLabel}</div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex rounded-full bg-[#1c1c1e] p-1">
            <a
              href="/today"
              className={`rounded-full px-4 py-2 text-sm ${
                view === "today" ? "bg-[#d6ff4b] text-[#121214]" : "text-[#a1a1aa]"
              }`}
            >
              Сегодня
            </a>
            <a
              href="/habits"
              className={`rounded-full px-4 py-2 text-sm ${
                view === "month" ? "bg-[#d6ff4b] text-[#121214]" : "text-[#a1a1aa]"
              }`}
            >
              Месяц
            </a>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-[#1c1c1e] px-1 py-1 text-sm text-white">
            <button
              type="button"
              aria-label="Предыдущий месяц"
              className="flex h-11 w-11 items-center justify-center"
              onClick={() => {
                const next = shiftMonth(viewYear, viewMonth, -1);
                setViewMonth(next.year, next.monthIndex);
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <span className="min-w-[120px] text-center">{formatMonthTitle(viewYear, viewMonth)}</span>
            <button
              type="button"
              aria-label="Следующий месяц"
              className="flex h-11 w-11 items-center justify-center"
              onClick={() => {
                const next = shiftMonth(viewYear, viewMonth, 1);
                setViewMonth(next.year, next.monthIndex);
              }}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {view === "today" ? (
        <TodayPanel />
      ) : (
        <>
          <div ref={gridRef} className="mt-6 overflow-x-auto">
            <div className="flex min-w-max gap-3">
              <div
                data-habit-names
                className="sticky left-0 z-10 w-[168px] shrink-0 bg-[#121214] pr-2 min-[801px]:w-[240px]"
              >
                <div className="h-10" />
                <div className="mb-2 h-[22px]" />
                <div className="flex h-[34px] items-end text-sm text-[#8e8e93]">Привычка</div>
                <div className="mt-1 space-y-1">
                  {data.habits.map((habit) => (
                    <button
                      key={habit.id}
                      type="button"
                      onClick={() => setDialog(habit)}
                      className="flex h-10 w-full items-center gap-2 rounded-lg px-1 text-left text-sm text-[#f4f4f5] hover:bg-[#1c1c1e]"
                    >
                      <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1c1c1e] text-[#d6ff4b] min-[801px]:flex">
                        <HabitIcon name={habit.icon} />
                      </span>
                      <span className="truncate" title={habit.title}>
                        {habit.title}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setDialog("new")}
                  className="mt-3 flex min-h-11 items-center gap-1 whitespace-nowrap text-sm text-[#d6ff4b]"
                >
                  <Plus size={16} />
                  Добавить привычку
                </button>
              </div>

              <div>
                <div className="mb-0 flex h-10 items-end gap-1">
                  {dates.map((date) => {
                    const day = Number(date.slice(-2));
                    const ratio = dayCompletionRatio(data.habits, date, today, logs);
                    const color = PERIOD_COLORS[periodIndex(day, dates.length)];
                    return (
                      <div
                        key={date}
                        ref={date === today ? todayHeadRef : undefined}
                        className="flex w-9 justify-center"
                      >
                        <div
                          className="w-2 rounded-full"
                          style={{
                            height: `${Math.max(4, ratio * 36)}px`,
                            background: ratio === 0 ? "#2a2a2e" : color,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mb-2 flex h-[22px] items-center gap-2">
                  {[0, 1, 2, 3].map((period) => (
                    <div
                      key={period}
                      className="rounded-full px-2 py-0.5 text-[11px] text-[#121214]"
                      style={{ background: PERIOD_COLORS[period] }}
                    >
                      {periodCompletion(data.habits, dates, today, logs, period)}%
                    </div>
                  ))}
                </div>
                <div className="flex h-[34px] items-end gap-1 text-[11px] text-[#8e8e93]">
                  {dates.map((date) => {
                    const day = Number(date.slice(-2));
                    const weekday = WEEKDAYS_SHORT[new Date(viewYear, viewMonth, day).getDay()];
                    return (
                      <div key={date} className="w-9 text-center">
                        <div>{weekday}</div>
                        <div className="text-[#d4d4d8]">{day}</div>
                      </div>
                    );
                  })}
                  <div className="w-10 text-center">%</div>
                  <div className="w-12 text-center">Серия</div>
                </div>
                <div className="mt-1 space-y-1">
                  {data.habits.map((habit) => {
                    const stats = habitMonthStats(habit, dates, today, logs);
                    return (
                      <div key={habit.id} className="flex h-10 items-center gap-1">
                        {dates.map((date) => {
                          const day = Number(date.slice(-2));
                          const status = cellStatus(habit, date, today, logs);
                          return (
                            <Cell
                              key={date}
                              status={status}
                              color={PERIOD_COLORS[periodIndex(day, dates.length)]}
                              today={date === today}
                              goal={Boolean(habit.goalId)}
                              onClick={() => cycle(habit, date)}
                            />
                          );
                        })}
                        <div className="w-10 text-center text-xs text-[#d4d4d8]">{stats.percent}%</div>
                        <div className="w-12 text-center text-xs text-[#d4d4d8]">{stats.streak}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#a1a1aa]">
            <span className="flex items-center gap-2">
              <span className="text-[#71717a]">–</span> Пропущено
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-[#3f3f46]" /> По плану впереди
            </span>
            <span className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-[4px]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(135deg, #3f3f46 0 1px, transparent 1px 3px)",
                }}
              />
              Не по плану
            </span>
            <span className="flex items-center gap-2">
              <Target size={12} className="text-[#9b8cff]" /> Связана с целью
            </span>
          </div>
        </>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <RatingCard
          title="Настроение"
          summary={mood}
          selected={todayRating?.mood ?? null}
          values={dates.map((date) =>
            compareISO(date, today) > 0 ? null : (ratingByDate.get(date)?.mood ?? null),
          )}
          daysCount={dates.length}
          onPick={(value) => setRating(today, { mood: value })}
        />
        <RatingCard
          title="Качество сна"
          summary={sleep}
          selected={todayRating?.sleep ?? null}
          values={dates.map((date) =>
            compareISO(date, today) > 0 ? null : (ratingByDate.get(date)?.sleep ?? null),
          )}
          daysCount={dates.length}
          onPick={(value) => setRating(today, { sleep: value })}
        />
      </div>

      <h2 className="mt-8 text-2xl font-semibold text-white">Аналитика</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl bg-[#1c1c1e] p-4">
          <div className="text-sm text-[#8e8e93]">Выполнено за месяц</div>
          <div className="mt-2 text-3xl text-white">{monthStats.percent}%</div>
          <div className="mt-1 text-xs text-[#8e8e93]">{formatMonthTitle(viewYear, viewMonth)}</div>
        </article>
        <article className="rounded-2xl bg-[#1c1c1e] p-4">
          <div className="text-sm text-[#8e8e93]">Идеальных дней</div>
          <div className="mt-2 text-3xl text-white">{perfect.perfect}</div>
          <div className="mt-1 text-xs text-[#8e8e93]">из {perfect.withPlan} дней с планом</div>
        </article>
        <article className="rounded-2xl bg-[#1c1c1e] p-4">
          <div className="text-sm text-[#8e8e93]">Серия идеальных дней</div>
          <div className="mt-2 text-3xl text-white">{perfect.streak}</div>
          <div className="mt-1 text-xs text-[#8e8e93]">подряд</div>
        </article>
        <article className="rounded-2xl bg-[#1c1c1e] p-4">
          <div className="text-sm text-[#8e8e93]">Отметки по плану</div>
          <div className="mt-2 text-3xl text-white">
            {monthStats.done}
            <span className="text-lg text-[#8e8e93]"> из {monthStats.planned}</span>
          </div>
          <div className="mt-1 text-xs text-[#8e8e93]">
            пропущено {monthStats.missed}, частично {monthStats.partial}
          </div>
        </article>
      </div>

      {dialog && (
        <HabitDialog
          initial={dialog === "new" ? undefined : dialog}
          goals={data.goals}
          today={today}
          onClose={() => setDialog(null)}
          onSave={(habit) => {
            if (habit.id) updateHabit(habit as Habit);
            else addHabit(habit);
            setDialog(null);
          }}
          onDelete={
            dialog === "new"
              ? undefined
              : () => {
                  removeHabit(dialog.id);
                  setDialog(null);
                }
          }
        />
      )}
    </div>
  );
}

function RatingCard({
  title,
  summary,
  selected,
  values,
  daysCount,
  onPick,
}: {
  title: string;
  summary: { average: number | null; rated: number; total: number; mode: number | null };
  selected: number | null;
  values: Array<number | null>;
  daysCount: number;
  onPick: (value: number) => void;
}) {
  return (
    <section className="rounded-2xl bg-[#161618] p-4">
      <div className="flex flex-col gap-3">
        <div>
          <div className="text-sm text-[#a1a1aa]">{title}</div>
          <div className="mt-1 text-3xl text-white">
            {summary.average == null ? "—" : summary.average.toFixed(1)}
            <span className="text-base text-[#8e8e93]"> из 5</span>
          </div>
          <div className="mt-1 text-xs text-[#8e8e93]">
            {summary.rated === 0
              ? "нет оценок"
              : `оценено ${summary.rated} из ${summary.total} дней`}
          </div>
          {summary.mode != null && (
            <div className="text-xs text-[#8e8e93]">чаще всего — {summary.mode}</div>
          )}
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => {
            const active = selected === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => onPick(value)}
                className={`h-11 w-11 rounded-xl text-sm ${
                  active ? "bg-[#d6ff4b] text-[#121214]" : "bg-[#1c1c1e] text-[#d4d4d8]"
                }`}
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-3">
        <Sparkline values={values} daysCount={daysCount} />
      </div>
    </section>
  );
}

function TodayPanel() {
  const data = useDataset();
  const today = useAppStore((state) => state.today)();
  const setLog = useAppStore((state) => state.setLog);
  const logs = logMap(data.logs);
  const tasks = data.tasks.filter((task) => task.date === today && !task.done);
  const habits = data.habits.filter(
    (habit) => habit.weekdays.includes(new Date(`${today}T00:00:00`).getDay()) && habit.startDate <= today,
  );

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <section className="rounded-2xl bg-[#1c1c1e] p-4">
        <h2 className="text-lg text-white">Привычки на сегодня</h2>
        <div className="mt-3 space-y-2">
          {habits.length === 0 && <p className="text-sm text-[#8e8e93]">На сегодня привычек нет.</p>}
          {habits.map((habit) => {
            const status = logs.get(`${habit.id}:${today}`)?.status;
            const done = status === "done" || status === "unplanned";
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => setLog(habit.id, today, done ? null : "done")}
                className="flex min-h-12 w-full items-center gap-3 rounded-xl bg-[#121214] px-3 py-2 text-left"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm ${
                    done ? "bg-[#d6ff4b] text-[#121214]" : "border border-[#3f3f46] text-transparent"
                  }`}
                >
                  ✓
                </span>
                <HabitIcon name={habit.icon} />
                <span className="text-sm text-white">{habit.title}</span>
              </button>
            );
          })}
        </div>
      </section>
      <section className="rounded-2xl bg-[#1c1c1e] p-4">
        <h2 className="text-lg text-white">Задачи на сегодня</h2>
        <div className="mt-3 space-y-2">
          {tasks.length === 0 && (
            <p className="text-sm text-[#8e8e93]">В планере на сегодня задач нет.</p>
          )}
          {tasks.map((task) => (
            <div key={task.id} className="rounded-xl bg-[#121214] px-3 py-3 text-sm text-white">
              <span className="text-[#8e8e93]">{task.time}</span> {task.title}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
