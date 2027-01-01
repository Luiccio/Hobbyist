export type DataMode = "demo" | "personal";

export type LogStatus = "done" | "missed" | "unplanned" | "ahead";

export type SectionId =
  | "today"
  | "habits"
  | "planner"
  | "goals"
  | "finance"
  | "diary"
  | "account";

export interface Habit {
  id: string;
  title: string;
  icon: string;
  weekdays: number[];
  startDate: string;
  goalId: string | null;
}

export interface HabitLog {
  habitId: string;
  date: string;
  status: Exclude<LogStatus, "ahead">;
}

export interface DayRating {
  date: string;
  mood: number | null;
  sleep: number | null;
}

export interface PlannerTask {
  id: string;
  title: string;
  date: string;
  time: string;
  done: boolean;
  goalId: string | null;
}

export interface GoalStep {
  id: string;
  title: string;
  done: boolean;
}

export interface GoalStage {
  id: string;
  title: string;
  steps: GoalStep[];
}

export interface Goal {
  id: string;
  title: string;
  stages: GoalStage[];
}

export interface FinanceAccount {
  id: string;
  name: string;
  balance: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  target: number;
  saved: number;
}

export interface DiaryEntry {
  id: string;
  date: string;
  text: string;
  mood: number | null;
  energy: number | null;
}

export interface TextPart {
  text: string;
  href?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  createdAt: string;
  parts: TextPart[];
  attachmentName?: string;
}

export interface VoiceCall {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  failed: boolean;
}

export interface Profile {
  name: string;
}

export interface Dataset {
  profile: Profile;
  habits: Habit[];
  logs: HabitLog[];
  ratings: DayRating[];
  tasks: PlannerTask[];
  goals: Goal[];
  accounts: FinanceAccount[];
  savings: SavingsGoal[];
  diary: DiaryEntry[];
  messages: ChatMessage[];
  calls: VoiceCall[];
}

export interface PersistedState {
  mode: DataMode;
  demo: Dataset;
  personal: Dataset;
  sidebarCollapsed: boolean;
}
