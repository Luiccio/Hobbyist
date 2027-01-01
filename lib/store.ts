"use client";

import { openDB } from "idb";
import { create } from "zustand";
import { createDemoDataset, createPersonalDataset, DEMO_TODAY } from "./demo";
import { realTodayISO } from "./dates";
import type {
  DataMode,
  Dataset,
  DayRating,
  DiaryEntry,
  FinanceAccount,
  Goal,
  Habit,
  HabitLog,
  PersistedState,
  PlannerTask,
  SavingsGoal,
  TextPart,
} from "./types";

const DB_NAME = "autofocus";
const STORE = "state";

async function readState(): Promise<PersistedState | null> {
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
    },
  });
  return ((await db.get(STORE, "root")) as PersistedState | undefined) ?? null;
}

async function writeState(state: PersistedState): Promise<void> {
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
    },
  });
  await db.put(STORE, state, "root");
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

interface AppState {
  hydrated: boolean;
  mode: DataMode;
  demo: Dataset;
  personal: Dataset;
  sidebarCollapsed: boolean;
  assistantOpen: boolean;
  viewYear: number;
  viewMonth: number;
  hydrate: () => Promise<void>;
  setMode: (mode: DataMode) => void;
  setSidebarCollapsed: (value: boolean) => void;
  setAssistantOpen: (value: boolean) => void;
  setViewMonth: (year: number, month: number) => void;
  today: () => string;
  data: () => Dataset;
  updateData: (recipe: (draft: Dataset) => void) => void;
  setProfileName: (name: string) => void;
  addHabit: (habit: Omit<Habit, "id">) => void;
  updateHabit: (habit: Habit) => void;
  removeHabit: (id: string) => void;
  setLog: (habitId: string, date: string, status: HabitLog["status"] | null) => void;
  setRating: (date: string, patch: Partial<Pick<DayRating, "mood" | "sleep">>) => void;
  addTask: (task: Omit<PlannerTask, "id" | "done">) => void;
  updateTask: (task: PlannerTask) => void;
  removeTask: (id: string) => void;
  addGoal: (title: string) => void;
  toggleStep: (goalId: string, stageId: string, stepId: string) => void;
  addStep: (goalId: string, title: string) => void;
  addAccount: (name: string, balance: number) => void;
  addSavings: (title: string, target: number) => void;
  addToSavings: (id: string, amount: number) => void;
  addDiary: (entry: Omit<DiaryEntry, "id">) => void;
  sendMessage: (text: string, attachmentName?: string) => void;
  pushAssistant: (parts: TextPart[]) => void;
  resetDemo: () => void;
}

function snapshot(state: AppState): PersistedState {
  return {
    mode: state.mode,
    demo: state.demo,
    personal: state.personal,
    sidebarCollapsed: state.sidebarCollapsed,
  };
}

export function useDataset(): Dataset {
  const mode = useAppStore((state) => state.mode);
  const demo = useAppStore((state) => state.demo);
  const personal = useAppStore((state) => state.personal);
  return mode === "demo" ? demo : personal;
}

export const useAppStore = create<AppState>((set, get) => {
  const persist = () => {
    const state = get();
    if (!state.hydrated) return;
    void writeState(snapshot(state));
  };

  const patchData = (recipe: (draft: Dataset) => Dataset) => {
    const state = get();
    if (state.mode === "demo") set({ demo: recipe(state.demo) });
    else set({ personal: recipe(state.personal) });
    persist();
  };

  return {
    hydrated: false,
    mode: "demo",
    demo: createDemoDataset(),
    personal: createPersonalDataset(),
    sidebarCollapsed: false,
    assistantOpen: false,
    viewYear: 2026,
    viewMonth: 11,
    hydrate: async () => {
      const saved = await readState();
      if (saved) {
        set({
          hydrated: true,
          mode: saved.mode,
          demo: saved.demo,
          personal: saved.personal,
          sidebarCollapsed: saved.sidebarCollapsed,
          viewYear: saved.mode === "demo" ? 2026 : new Date().getFullYear(),
          viewMonth: saved.mode === "demo" ? 11 : new Date().getMonth(),
        });
      } else {
        set({ hydrated: true });
        persist();
      }
    },
    setMode: (mode) => {
      const now = new Date();
      set({
        mode,
        viewYear: mode === "demo" ? 2026 : now.getFullYear(),
        viewMonth: mode === "demo" ? 11 : now.getMonth(),
      });
      persist();
    },
    setSidebarCollapsed: (value) => {
      set({ sidebarCollapsed: value });
      persist();
    },
    setAssistantOpen: (value) => set({ assistantOpen: value }),
    setViewMonth: (year, month) => set({ viewYear: year, viewMonth: month }),
    today: () => (get().mode === "demo" ? DEMO_TODAY : realTodayISO()),
    data: () => (get().mode === "demo" ? get().demo : get().personal),
    updateData: (recipe) => {
      patchData((current) => {
        const draft = structuredClone(current);
        recipe(draft);
        return draft;
      });
    },
    setProfileName: (name) => {
      get().updateData((draft) => {
        draft.profile.name = name;
      });
    },
    addHabit: (habit) => {
      get().updateData((draft) => {
        draft.habits.push({ ...habit, id: uid("habit") });
      });
    },
    updateHabit: (habit) => {
      get().updateData((draft) => {
        draft.habits = draft.habits.map((item) => (item.id === habit.id ? habit : item));
      });
    },
    removeHabit: (id) => {
      get().updateData((draft) => {
        draft.habits = draft.habits.filter((item) => item.id !== id);
        draft.logs = draft.logs.filter((item) => item.habitId !== id);
      });
    },
    setLog: (habitId, date, status) => {
      get().updateData((draft) => {
        draft.logs = draft.logs.filter((item) => !(item.habitId === habitId && item.date === date));
        if (status) draft.logs.push({ habitId, date, status });
      });
    },
    setRating: (date, patch) => {
      get().updateData((draft) => {
        const existing = draft.ratings.find((item) => item.date === date);
        if (existing) {
          if (patch.mood !== undefined) existing.mood = patch.mood;
          if (patch.sleep !== undefined) existing.sleep = patch.sleep;
        } else {
          draft.ratings.push({
            date,
            mood: patch.mood ?? null,
            sleep: patch.sleep ?? null,
          });
        }
      });
    },
    addTask: (task) => {
      get().updateData((draft) => {
        draft.tasks.push({ ...task, id: uid("task"), done: false });
      });
    },
    updateTask: (task) => {
      get().updateData((draft) => {
        draft.tasks = draft.tasks.map((item) => (item.id === task.id ? task : item));
      });
    },
    removeTask: (id) => {
      get().updateData((draft) => {
        draft.tasks = draft.tasks.filter((item) => item.id !== id);
      });
    },
    addGoal: (title) => {
      get().updateData((draft) => {
        const goal: Goal = {
          id: uid("goal"),
          title,
          stages: [{ id: uid("stage"), title: "Шаги", steps: [] }],
        };
        draft.goals.push(goal);
      });
    },
    toggleStep: (goalId, stageId, stepId) => {
      get().updateData((draft) => {
        const goal = draft.goals.find((item) => item.id === goalId);
        const stage = goal?.stages.find((item) => item.id === stageId);
        const step = stage?.steps.find((item) => item.id === stepId);
        if (step) step.done = !step.done;
      });
    },
    addStep: (goalId, title) => {
      get().updateData((draft) => {
        const goal = draft.goals.find((item) => item.id === goalId);
        if (!goal) return;
        if (goal.stages.length === 0) {
          goal.stages.push({ id: uid("stage"), title: "Шаги", steps: [] });
        }
        goal.stages[0].steps.push({ id: uid("step"), title, done: false });
      });
    },
    addAccount: (name, balance) => {
      get().updateData((draft) => {
        const account: FinanceAccount = { id: uid("acc"), name, balance };
        draft.accounts.push(account);
      });
    },
    addSavings: (title, target) => {
      get().updateData((draft) => {
        const item: SavingsGoal = { id: uid("save"), title, target, saved: 0 };
        draft.savings.push(item);
      });
    },
    addToSavings: (id, amount) => {
      get().updateData((draft) => {
        const item = draft.savings.find((entry) => entry.id === id);
        if (item) item.saved = Math.max(0, item.saved + amount);
      });
    },
    addDiary: (entry) => {
      get().updateData((draft) => {
        draft.diary.unshift({ ...entry, id: uid("diary") });
      });
    },
    sendMessage: (text, attachmentName) => {
      get().updateData((draft) => {
        draft.messages.push({
          id: uid("msg"),
          role: "user",
          createdAt: new Date().toISOString(),
          parts: [{ text }],
          attachmentName,
        });
      });
    },
    pushAssistant: (parts) => {
      get().updateData((draft) => {
        draft.messages.push({
          id: uid("msg"),
          role: "assistant",
          createdAt: new Date().toISOString(),
          parts,
        });
      });
    },
    resetDemo: () => {
      set({ demo: createDemoDataset(), mode: "demo", viewYear: 2026, viewMonth: 11 });
      persist();
    },
  };
});
