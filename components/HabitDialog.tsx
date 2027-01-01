"use client";

import { useState } from "react";
import { HABIT_ICON_OPTIONS, HabitIcon } from "./HabitIcon";
import { WEEKDAYS_SHORT } from "@/lib/dates";
import type { Goal, Habit } from "@/lib/types";

const ORDER = [1, 2, 3, 4, 5, 6, 0];

export function HabitDialog({
  initial,
  goals,
  today,
  onClose,
  onSave,
  onDelete,
}: {
  initial?: Habit;
  goals: Goal[];
  today: string;
  onClose: () => void;
  onSave: (habit: Omit<Habit, "id"> & { id?: string }) => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "spark");
  const [weekdays, setWeekdays] = useState<number[]>(initial?.weekdays ?? [0, 1, 2, 3, 4, 5, 6]);
  const [startDate, setStartDate] = useState(initial?.startDate ?? today);
  const [goalId, setGoalId] = useState(initial?.goalId ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 min-[801px]:items-center min-[801px]:p-4"
      onClick={onClose}
    >
      <form
        className="max-h-[min(92vh,720px)] w-full max-w-md overflow-y-auto rounded-2xl border border-[#2a2a2e] bg-[#1c1c1e] p-5"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim() || weekdays.length === 0) return;
          onSave({
            id: initial?.id,
            title: title.trim(),
            icon,
            weekdays,
            startDate,
            goalId: goalId || null,
          });
        }}
      >
        <h2 className="text-lg text-white">{initial ? "Привычка" : "Новая привычка"}</h2>
        <label className="mt-4 block text-xs text-[#8e8e93]">Название</label>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-[#2a2a2e] bg-[#121214] px-3 py-2 text-base text-white outline-none"
        />
        <div className="mt-3 text-xs text-[#8e8e93]">Иконка</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {HABIT_ICON_OPTIONS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setIcon(name)}
              className={`flex h-11 w-11 items-center justify-center rounded-lg ${
                icon === name ? "bg-[#d6ff4b] text-[#121214]" : "bg-[#121214] text-[#d6ff4b]"
              }`}
            >
              <HabitIcon name={name} />
            </button>
          ))}
        </div>
        <div className="mt-3 text-xs text-[#8e8e93]">Дни</div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {ORDER.map((day) => {
            const on = weekdays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() =>
                  setWeekdays((current) =>
                    on ? current.filter((item) => item !== day) : [...current, day],
                  )
                }
                className={`h-11 rounded-lg text-xs ${
                  on ? "bg-[#d6ff4b] text-[#121214]" : "bg-[#121214] text-[#a1a1aa]"
                }`}
              >
                {WEEKDAYS_SHORT[day]}
              </button>
            );
          })}
        </div>
        <label className="mt-3 block text-xs text-[#8e8e93]">С какого дня</label>
        <input
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-[#2a2a2e] bg-[#121214] px-3 py-2 text-base text-white outline-none"
        />
        <label className="mt-3 block text-xs text-[#8e8e93]">Цель</label>
        <select
          value={goalId}
          onChange={(event) => setGoalId(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-[#2a2a2e] bg-[#121214] px-3 py-2 text-base text-white outline-none"
        >
          <option value="">Без цели</option>
          {goals.map((goal) => (
            <option key={goal.id} value={goal.id}>
              {goal.title}
            </option>
          ))}
        </select>
        {confirmDelete ? (
          <div className="mt-5 rounded-xl bg-[#121214] p-3">
            <p className="text-sm text-white">Удалить привычку «{initial?.title}»?</p>
            <div className="mt-3 flex flex-col gap-2 min-[801px]:flex-row min-[801px]:justify-end">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-11 rounded-xl px-3 text-sm text-[#a1a1aa]"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="min-h-11 rounded-xl bg-[#ff4d8d] px-3 text-sm text-white"
              >
                Да, удалить
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-3 min-[801px]:flex-row min-[801px]:items-center min-[801px]:justify-between">
            {onDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-11 self-start text-sm text-[#ff4d8d]"
              >
                Удалить
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 flex-1 rounded-xl px-3 text-sm text-[#a1a1aa] min-[801px]:flex-none"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="min-h-11 flex-1 rounded-xl bg-[#d6ff4b] px-3 text-sm text-[#121214] min-[801px]:flex-none"
              >
                Сохранить
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
