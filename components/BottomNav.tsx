"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  CircleUser,
  Goal,
  ListChecks,
  MoreHorizontal,
  Sun,
  Wallet,
  X,
} from "lucide-react";

const PRIMARY = [
  { href: "/today", label: "Сегодня", icon: Sun },
  { href: "/habits", label: "Привычки", icon: ListChecks },
  { href: "/planner", label: "Планер", icon: CalendarDays },
];

const MORE = [
  { href: "/goals", label: "Цели", icon: Goal },
  { href: "/finance", label: "Финансы", icon: Wallet },
  { href: "/diary", label: "Дневник", icon: BookOpen },
  { href: "/account", label: "Личный кабинет", icon: CircleUser },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href === "/habits" && pathname === "/");
}

export function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MORE.some((item) => isActive(pathname, item.href));

  return (
    <>
      {moreOpen && (
        <button
          type="button"
          aria-label="Закрыть меню"
          className="fixed inset-0 z-40 bg-black/50 min-[801px]:hidden"
          onClick={() => setMoreOpen(false)}
        />
      )}
      {moreOpen && (
        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-50 px-3 min-[801px]:hidden">
          <div className="rounded-2xl border border-[#2a2a2e] bg-[#1c1c1e] p-2">
            <div className="mb-1 flex items-center justify-between px-2 py-1">
              <span className="text-sm text-[#a1a1aa]">Ещё</span>
              <button
                type="button"
                aria-label="Закрыть"
                onClick={() => setMoreOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[#a1a1aa]"
              >
                <X size={18} />
              </button>
            </div>
            {MORE.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm ${
                    active ? "bg-[#222226] text-[#d6ff4b]" : "text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#2a2a2e] bg-[#161618] pb-[env(safe-area-inset-bottom)] min-[801px]:hidden">
        <div className="grid h-16 grid-cols-4">
          {PRIMARY.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 ${
                  active ? "text-[#d6ff4b]" : "text-[#a1a1aa]"
                }`}
              >
                <Icon size={20} />
                <span className="text-[11px] leading-none">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            className={`flex flex-col items-center justify-center gap-1 ${
              moreActive || moreOpen ? "text-[#d6ff4b]" : "text-[#a1a1aa]"
            }`}
          >
            <MoreHorizontal size={20} />
            <span className="text-[11px] leading-none">Ещё</span>
          </button>
        </div>
      </nav>
    </>
  );
}
