"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronsLeft,
  ChevronsRight,
  CircleUser,
  Goal,
  ListChecks,
  MessageCircle,
  Sun,
  Wallet,
} from "lucide-react";
import { ASSISTANT_ENABLED } from "@/lib/features";
import { useAppStore } from "@/lib/store";

const ITEMS = [
  { href: "/today", label: "Сегодня", icon: Sun },
  { href: "/habits", label: "Привычки", icon: ListChecks },
  { href: "/planner", label: "Планер", icon: CalendarDays },
  { href: "/goals", label: "Цели", icon: Goal },
  { href: "/finance", label: "Финансы", icon: Wallet },
  { href: "/diary", label: "Дневник", icon: BookOpen },
  { href: "/account", label: "Личный кабинет", icon: CircleUser },
];

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useAppStore((state) => state.sidebarCollapsed);
  const setCollapsed = useAppStore((state) => state.setSidebarCollapsed);
  const setAssistantOpen = useAppStore((state) => state.setAssistantOpen);

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col border-r border-[#2a2a2e] bg-[#161618] ${
        collapsed ? "w-[72px]" : "w-[220px]"
      }`}
    >
      <div className="flex h-14 items-center px-4">
        <Link href="/habits" className="truncate text-[15px] font-medium tracking-tight text-white">
          {collapsed ? "a." : "autofocus.app"}
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="mx-2 mb-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#8e8e93] hover:bg-[#222226] hover:text-white"
      >
        {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        {!collapsed && <span>Свернуть</span>}
      </button>

      <nav className="flex flex-1 flex-col gap-1 px-2">
        {ITEMS.map((item) => {
          const active = pathname === item.href || (item.href === "/habits" && pathname === "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${
                active
                  ? "bg-[#222226] text-[#d6ff4b]"
                  : "text-[#a1a1aa] hover:bg-[#1e1e22] hover:text-white"
              }`}
            >
              <Icon size={16} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {ASSISTANT_ENABLED && (
        <div className="px-2 pb-4">
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#d6ff4b] hover:bg-[#222226]"
            title="Ассистент"
          >
            <MessageCircle size={16} />
            {!collapsed && <span>Ассистент</span>}
          </button>
        </div>
      )}
    </aside>
  );
}
