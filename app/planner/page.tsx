"use client";

import { useState } from "react";
import { PageFrame } from "@/components/PageFrame";
import { formatLongDate } from "@/lib/dates";
import { useAppStore, useDataset } from "@/lib/store";

export default function PlannerPage() {
  const data = useDataset();
  const today = useAppStore((s) => s.today)();
  const addTask = useAppStore((s) => s.addTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const removeTask = useAppStore((s) => s.removeTask);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("20:00");
  const [goalId, setGoalId] = useState("");

  const overdue = data.tasks.filter((task) => !task.done && task.date < today);
  const upcoming = data.tasks
    .filter((task) => task.date >= today || task.done)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  return (
    <PageFrame title="Планер">
      <form
        className="mb-5 grid gap-2 rounded-2xl bg-[#1c1c1e] p-4 md:grid-cols-[1fr_140px_110px_160px_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          addTask({ title: title.trim(), date, time, goalId: goalId || null });
          setTitle("");
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Новая задача"
          className="min-h-11 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
        />
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="min-h-11 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
        />
        <input
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          className="min-h-11 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
        />
        <select
          value={goalId}
          onChange={(event) => setGoalId(event.target.value)}
          className="min-h-11 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
        >
          <option value="">Без цели</option>
          {data.goals.map((goal) => (
            <option key={goal.id} value={goal.id}>
              {goal.title}
            </option>
          ))}
        </select>
        <button type="submit" className="min-h-11 rounded-xl bg-[#d6ff4b] px-3 py-2 text-sm text-[#121214]">
          Добавить
        </button>
      </form>

      <section>
        <h2 className="text-sm text-[#ff9f1a]">Просрочено</h2>
        <div className="mt-2 space-y-2">
          {overdue.length === 0 && <p className="text-sm text-[#8e8e93]">Просроченных задач нет.</p>}
          {overdue.map((task) => (
            <TaskRow
              key={task.id}
              title={task.title}
              meta={`${formatLongDate(task.date)} · ${task.time}`}
              done={task.done}
              onToggle={() => updateTask({ ...task, done: !task.done })}
              onMove={() => updateTask({ ...task, date: today })}
              onDelete={() => removeTask(task.id)}
            />
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-sm text-[#a1a1aa]">Дальше</h2>
        <div className="mt-2 space-y-2">
          {upcoming.length === 0 && <p className="text-sm text-[#8e8e93]">Задач пока нет.</p>}
          {upcoming.map((task) => (
            <TaskRow
              key={task.id}
              title={task.title}
              meta={`${formatLongDate(task.date)} · ${task.time}`}
              done={task.done}
              onToggle={() => updateTask({ ...task, done: !task.done })}
              onDelete={() => removeTask(task.id)}
            />
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

function TaskRow({
  title,
  meta,
  done,
  onToggle,
  onMove,
  onDelete,
}: {
  title: string;
  meta: string;
  done: boolean;
  onToggle: () => void;
  onMove?: () => void;
  onDelete: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-[#1c1c1e] px-3 py-3">
      <div className="flex min-w-0 items-start gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-label={done ? "Снять отметку" : "Отметить задачу"}
          className="flex h-11 w-11 shrink-0 items-center justify-center"
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-md text-sm ${
              done ? "bg-[#d6ff4b] text-[#121214]" : "border border-[#3f3f46]"
            }`}
          >
            {done ? "✓" : ""}
          </span>
        </button>
        <div className="min-w-0 pt-2">
          <div className={`text-sm ${done ? "text-[#71717a] line-through" : "text-white"}`}>{title}</div>
          <div className="text-xs text-[#8e8e93]">{meta}</div>
        </div>
      </div>
      {confirmDelete ? (
        <div className="flex flex-wrap items-center gap-2 pl-1">
          <span className="text-sm text-white">Удалить задачу?</span>
          <button
            type="button"
            onClick={onDelete}
            className="min-h-11 rounded-xl bg-[#ff4d8d] px-3 text-sm text-white"
          >
            Да, удалить
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="min-h-11 rounded-xl px-3 text-sm text-[#a1a1aa]"
          >
            Отмена
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 pl-1">
          {onMove && (
            <button
              type="button"
              onClick={onMove}
              className="min-h-11 rounded-xl px-3 text-sm text-[#d6ff4b]"
            >
              На сегодня
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-11 rounded-xl px-3 text-sm text-[#8e8e93]"
          >
            Удалить
          </button>
        </div>
      )}
    </div>
  );
}
