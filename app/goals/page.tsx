"use client";

import { useState } from "react";
import { PageFrame } from "@/components/PageFrame";
import { useAppStore, useDataset } from "@/lib/store";

export default function GoalsPage() {
  const data = useDataset();
  const addGoal = useAppStore((s) => s.addGoal);
  const addStep = useAppStore((s) => s.addStep);
  const toggleStep = useAppStore((s) => s.toggleStep);
  const [title, setTitle] = useState("");
  const [stepDrafts, setStepDrafts] = useState<Record<string, string>>({});

  return (
    <PageFrame title="Цели">
      <form
        className="mb-5 flex flex-col gap-2 min-[801px]:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          addGoal(title.trim());
          setTitle("");
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Новая цель"
          className="min-h-11 w-full flex-1 rounded-xl bg-[#1c1c1e] px-3 py-2 text-base text-white outline-none"
        />
        <button
          type="submit"
          className="min-h-11 w-full rounded-xl bg-[#d6ff4b] px-3 py-2 text-sm text-[#121214] min-[801px]:w-auto"
        >
          Добавить
        </button>
      </form>

      <div className="space-y-4">
        {data.goals.length === 0 && <p className="text-sm text-[#8e8e93]">Целей пока нет.</p>}
        {data.goals.map((goal) => {
          const steps = goal.stages.flatMap((stage) => stage.steps);
          const done = steps.filter((step) => step.done).length;
          const percent = steps.length === 0 ? 0 : Math.round((done / steps.length) * 100);
          const linkedHabits = data.habits.filter((habit) => habit.goalId === goal.id);
          const linkedTasks = data.tasks.filter((task) => task.goalId === goal.id && !task.done);
          return (
            <article key={goal.id} className="rounded-2xl bg-[#1c1c1e] p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg text-white">{goal.title}</h2>
                <div className="text-sm text-[#d6ff4b]">{percent}%</div>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#121214]">
                <div className="h-full bg-[#9b8cff]" style={{ width: `${percent}%` }} />
              </div>
              {goal.stages.map((stage) => (
                <div key={stage.id} className="mt-4">
                  <div className="text-xs uppercase tracking-wide text-[#8e8e93]">{stage.title}</div>
                  <div className="mt-2 space-y-1">
                    {stage.steps.map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => toggleStep(goal.id, stage.id, step.id)}
                        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-1 text-left text-sm text-white"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm ${
                            step.done ? "bg-[#9b8cff] text-[#121214]" : "border border-[#3f3f46]"
                          }`}
                        >
                          {step.done ? "✓" : ""}
                        </span>
                        <span className={step.done ? "text-[#71717a] line-through" : ""}>{step.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <form
                className="mt-3 flex flex-col gap-2 min-[801px]:flex-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  const value = stepDrafts[goal.id]?.trim();
                  if (!value) return;
                  addStep(goal.id, value);
                  setStepDrafts((current) => ({ ...current, [goal.id]: "" }));
                }}
              >
                <input
                  value={stepDrafts[goal.id] ?? ""}
                  onChange={(event) =>
                    setStepDrafts((current) => ({ ...current, [goal.id]: event.target.value }))
                  }
                  placeholder="Новый шаг"
                  className="min-h-11 w-full flex-1 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
                />
                <button
                  type="submit"
                  className="min-h-11 w-full rounded-xl bg-[#121214] px-3 text-sm text-[#d6ff4b] min-[801px]:w-auto"
                >
                  Шаг
                </button>
              </form>
              {(linkedHabits.length > 0 || linkedTasks.length > 0) && (
                <p className="mt-3 text-xs text-[#8e8e93]">
                  Связано: {linkedHabits.length} привычек, {linkedTasks.length} открытых задач
                </p>
              )}
            </article>
          );
        })}
      </div>
    </PageFrame>
  );
}
