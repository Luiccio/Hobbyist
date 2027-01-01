"use client";

import { useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { ASSISTANT_ENABLED } from "@/lib/features";
import { useAppStore } from "@/lib/store";
import { AssistantDrawer } from "./AssistantDrawer";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const setCollapsed = useAppStore((state) => state.setSidebarCollapsed);
  const setAssistantOpen = useAppStore((state) => state.setAssistantOpen);
  const collapsed = useAppStore((state) => state.sidebarCollapsed);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    const apply = () => {
      if (media.matches) setCollapsed(true);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [setCollapsed]);

  return (
    <div className="flex min-h-screen bg-[#121214] text-[#f4f4f5]">
      <div className={collapsed ? "w-[72px] shrink-0" : "w-[72px] shrink-0 md:w-[220px]"}>
        <div className="fixed inset-y-0 left-0 z-30">
          <Sidebar />
        </div>
      </div>
      <main className="min-w-0 flex-1 overflow-x-hidden">{children}</main>
      {ASSISTANT_ENABLED && (
        <>
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="fixed bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#d6ff4b] text-[#121214] shadow-lg"
            aria-label="Открыть ассистента"
          >
            <MessageCircle size={18} />
          </button>
          <AssistantDrawer />
        </>
      )}
    </div>
  );
}
