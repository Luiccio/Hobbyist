"use client";

import { useEffect, useState } from "react";
import { PageFrame } from "@/components/PageFrame";
import { ASSISTANT_ENABLED } from "@/lib/features";
import { useAppStore, useDataset } from "@/lib/store";

export default function AccountPage() {
  const mode = useAppStore((s) => s.mode);
  const data = useDataset();
  const setMode = useAppStore((s) => s.setMode);
  const setProfileName = useAppStore((s) => s.setProfileName);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const [name, setName] = useState(data.profile.name);

  useEffect(() => {
    setName(data.profile.name);
  }, [data.profile.name, mode]);

  return (
    <PageFrame title="Личный кабинет">
      <section className="max-w-lg rounded-2xl bg-[#1c1c1e] p-4">
        <label className="text-xs text-[#8e8e93]">Имя</label>
        <div className="mt-1 flex gap-2">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="flex-1 rounded-xl bg-[#121214] px-3 py-2 text-sm text-white outline-none"
          />
          <button
            type="button"
            onClick={() => setProfileName(name.trim())}
            className="rounded-xl bg-[#d6ff4b] px-3 py-2 text-sm text-[#121214]"
          >
            Сохранить
          </button>
        </div>
        {ASSISTANT_ENABLED && (
          <p className="mt-2 text-xs text-[#8e8e93]">Ассистент обращается по этому имени.</p>
        )}

        <div className="mt-5 text-xs text-[#8e8e93]">Данные</div>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("demo")}
            className={`rounded-xl px-3 py-2 text-sm ${
              mode === "demo" ? "bg-[#d6ff4b] text-[#121214]" : "bg-[#121214] text-white"
            }`}
          >
            Демо декабря 2026
          </button>
          <button
            type="button"
            onClick={() => setMode("personal")}
            className={`rounded-xl px-3 py-2 text-sm ${
              mode === "personal" ? "bg-[#d6ff4b] text-[#121214]" : "bg-[#121214] text-white"
            }`}
          >
            Свои данные
          </button>
        </div>
        <button type="button" onClick={resetDemo} className="mt-3 text-sm text-[#f5d547]">
          Вернуть демо к исходному виду
        </button>
        <p className="mt-4 text-xs text-[#71717a]">Все записи хранятся только в этом браузере.</p>
      </section>
    </PageFrame>
  );
}
