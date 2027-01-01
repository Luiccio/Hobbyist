"use client";

import { useState } from "react";
import { PageFrame } from "@/components/PageFrame";
import { useAppStore, useDataset } from "@/lib/store";

export default function FinancePage() {
  const data = useDataset();
  const addAccount = useAppStore((s) => s.addAccount);
  const addSavings = useAppStore((s) => s.addSavings);
  const addToSavings = useAppStore((s) => s.addToSavings);

  const [accountName, setAccountName] = useState("");
  const [balance, setBalance] = useState("0");
  const [saveTitle, setSaveTitle] = useState("");
  const [target, setTarget] = useState("200000");

  return (
    <PageFrame title="Финансы">
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-[#1c1c1e] p-4">
          <h2 className="text-lg text-white">Счета</h2>
          {data.accounts.length === 0 ? (
            <p className="mt-3 text-sm text-[#8e8e93]">
              Счетов пока нет. Без счёта-накопления откладывать некуда.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {data.accounts.map((account) => (
                <div key={account.id} className="flex justify-between rounded-xl bg-[#121214] px-3 py-2 text-sm">
                  <span>{account.name}</span>
                  <span>{account.balance.toLocaleString("ru-RU")} ₽</span>
                </div>
              ))}
            </div>
          )}
          <form
            className="mt-4 flex flex-col gap-2 min-[801px]:flex-row min-[801px]:flex-wrap"
            onSubmit={(event) => {
              event.preventDefault();
              if (!accountName.trim()) return;
              addAccount(accountName.trim(), Number(balance) || 0);
              setAccountName("");
              setBalance("0");
            }}
          >
            <input
              value={accountName}
              onChange={(event) => setAccountName(event.target.value)}
              placeholder="Название счёта"
              className="min-h-11 w-full flex-1 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
            />
            <input
              value={balance}
              onChange={(event) => setBalance(event.target.value)}
              className="min-h-11 w-full rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none min-[801px]:w-28"
            />
            <button
              type="submit"
              className="min-h-11 w-full rounded-xl bg-[#d6ff4b] px-3 py-2 text-sm text-[#121214] min-[801px]:w-auto"
            >
              Завести счёт
            </button>
          </form>
        </section>

        <section className="rounded-2xl bg-[#1c1c1e] p-4">
          <h2 className="text-lg text-white">Накопления</h2>
          <div className="mt-3 space-y-3">
            {data.savings.length === 0 && (
              <p className="text-sm text-[#8e8e93]">Целей накопления пока нет.</p>
            )}
            {data.savings.map((item) => {
              const percent = item.target === 0 ? 0 : Math.min(100, Math.round((item.saved / item.target) * 100));
              return (
                <div key={item.id} className="rounded-xl bg-[#121214] p-3">
                  <div className="text-sm text-white">{item.title}</div>
                  <div className="mt-1 text-sm text-[#a1a1aa]">
                    {item.saved.toLocaleString("ru-RU")} из {item.target.toLocaleString("ru-RU")}
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1c1c1e]">
                    <div className="h-full bg-[#3ee0d0]" style={{ width: `${percent}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => addToSavings(item.id, 1000)}
                    className="mt-3 min-h-11 rounded-xl px-3 text-sm text-[#d6ff4b]"
                  >
                    Отложить 1 000 ₽
                  </button>
                </div>
              );
            })}
          </div>
          <form
            className="mt-4 flex flex-col gap-2 min-[801px]:flex-row min-[801px]:flex-wrap"
            onSubmit={(event) => {
              event.preventDefault();
              if (!saveTitle.trim()) return;
              addSavings(saveTitle.trim(), Number(target) || 0);
              setSaveTitle("");
            }}
          >
            <input
              value={saveTitle}
              onChange={(event) => setSaveTitle(event.target.value)}
              placeholder="Цель накопления"
              className="min-h-11 w-full flex-1 rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none"
            />
            <input
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              className="min-h-11 w-full rounded-xl bg-[#121214] px-3 py-2 text-base text-white outline-none min-[801px]:w-28"
            />
            <button
              type="submit"
              className="min-h-11 w-full rounded-xl bg-[#d6ff4b] px-3 py-2 text-sm text-[#121214] min-[801px]:w-auto"
            >
              Добавить
            </button>
          </form>
        </section>
      </div>
    </PageFrame>
  );
}
