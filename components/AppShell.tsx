"use client";

import { useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { ASSISTANT_ENABLED } from "@/lib/features";
import { useAppStore } from "@/lib/store";
import { AssistantDrawer } from "./AssistantDrawer";
import { BottomNav } from "./BottomNav";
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
      <div
        className={`hidden shrink-0 min-[801px]:block ${
          collapsed ? "w-[72px]" : "w-[220px]"
        }`}
      >
        <div className="fixed inset-y-0 left-0 z-30">
          <Sidebar />
        </div>
      </div>
      <main className="min-w-0 flex-1 overflow-x-hidden pb-[calc(80px+env(safe-area-inset-bottom))] min-[801px]:pb-0">
        {children}
      </main>
      <BottomNav />
      {ASSISTANT_ENABLED && (
        <>
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="fixed right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#d6ff4b] text-[#121214] shadow-lg min-[801px]:bottom-4"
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
