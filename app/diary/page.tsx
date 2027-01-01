"use client";

import { useState } from "react";
import { PageFrame } from "@/components/PageFrame";
import { formatLongDate } from "@/lib/dates";
import { useAppStore, useDataset } from "@/lib/store";

function ScorePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="text-sm text-[#a1a1aa]">{label}</div>
      <div className="mt-2 flex gap-2">
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            aria-pressed={value === score}
            onClick={() => onChange(score)}
            className={`h-11 w-11 rounded-xl text-sm ${
              value === score ? "bg-[#d6ff4b] text-[#121214]" : "bg-[#121214] text-[#d4d4d8]"
            }`}
          >
            {score}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function DiaryPage() {
  const data = useDataset();
  const today = useAppStore((s) => s.today)();
  const addDiary = useAppStore((s) => s.addDiary);
  const [text, setText] = useState("");
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const last = data.diary[0];

  return (
    <PageFrame title="Дневник">
      <p className="mb-4 text-sm text-[#8e8e93]">
        {last ? `Последняя запись: ${formatLongDate(last.date)}` : "Записей пока нет."}
      </p>
      <form
        className="rounded-2xl bg-[#1c1c1e] p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          addDiary({ date: today, text: text.trim(), mood, energy });
          setText("");
        }}
      >
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Что было сегодня"
          className="min-h-28 w-full rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
        />
        <div className="mt-3 flex flex-col gap-4">
          <ScorePicker label="Настроение" value={mood} onChange={setMood} />
          <ScorePicker label="Энергия" value={energy} onChange={setEnergy} />
        </div>
        <button
          type="submit"
          className="mt-4 min-h-11 w-full rounded-xl bg-[#d6ff4b] px-3 py-2 text-sm text-[#121214] min-[801px]:w-auto"
        >
          Сохранить запись
        </button>
      </form>

      <div className="mt-5 space-y-3">
        {data.diary.map((entry) => (
          <article key={entry.id} className="rounded-2xl bg-[#1c1c1e] p-4">
            <div className="text-xs text-[#8e8e93]">{formatLongDate(entry.date)}</div>
            <p className="mt-2 text-sm text-white">{entry.text}</p>
            <div className="mt-2 text-xs text-[#a1a1aa]">
              Настроение {entry.mood ?? "—"} · энергия {entry.energy ?? "—"}
            </div>
          </article>
        ))}
      </div>
    </PageFrame>
  );
}
