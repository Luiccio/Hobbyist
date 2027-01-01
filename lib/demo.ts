import { addDays, monthDates, weekdayOf } from "./dates";
import type { ChatMessage, Dataset, Habit, HabitLog } from "./types";

export const DEMO_TODAY = "2026-12-24";

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

function habit(
  id: string,
  title: string,
  icon: string,
  startDate: string,
  goalId: string | null = null,
): Habit {
  return { id, title, icon, weekdays: ALL_DAYS, startDate, goalId };
}

function buildLogs(habits: Habit[]): HabitLog[] {
  const logs: HabitLog[] = [];
  const dates = monthDates(2026, 11);
  for (const date of dates) {
    if (date > DEMO_TODAY) continue;
    const day = Number(date.slice(-2));
    for (const [index, item] of habits.entries()) {
      if (date < item.startDate) continue;
      const miss = (day + index * 3) % 11 === 0;
      const unplanned = !miss && (day + index) % 17 === 0;
      if (date === DEMO_TODAY) {
        if (index < 6) logs.push({ habitId: item.id, date, status: "done" });
        continue;
      }
      if (miss) logs.push({ habitId: item.id, date, status: "missed" });
      else if (unplanned) logs.push({ habitId: item.id, date, status: "unplanned" });
      else logs.push({ habitId: item.id, date, status: "done" });
    }
  }
  return logs;
}

function demoMessages(): ChatMessage[] {
  return [
    {
      id: "m-plan",
      role: "user",
      createdAt: "2026-12-24T16:08:00",
      parts: [
        {
          text: "Помоги составить план на 24 декабря 2026 г. с учётом моих задач и их времени.",
        },
      ],
    },
    {
      id: "m-answer",
      role: "assistant",
      createdAt: "2026-12-24T16:08:20",
      parts: [
        { text: "Позвольте доложить, что я увидел в записях, Каролина.\n\n" },
        { text: "На сегодня, 24 декабря, в " },
        { text: "Планере", href: "/planner" },
        {
          text: " нет ни одной задачи. Зато висят пять просроченных — все с 4 декабря: две из цели «Порядок в делах» и три про зависть, внешность и макбук. Все они стоят на 20:00, и если перенести их разом, вечер выйдет не планом, а наказанием.\n\n",
        },
        { text: "План на день — по вашим силам:\n" },
        {
          text: "• Утро, до 9:00 — «Витамины» и «каждое утро начинать с медитации». И чек-ин: настроение и сон. В ",
        },
        { text: "Дневнике", href: "/diary" },
        { text: " записей нет с 6 декабря, так что сравнить будет не с чем.\n" },
        {
          text: "• День, 12:00 — «Перенести весь список в выбранный инструмент и убрать дубли из заметок». Это последний шаг этапа цели, и он держит весь порядок в делах.\n",
        },
        {
          text: "• После обеда, 15:00 — «начать привлекать каждый день новых клиентов»: полчаса, один подход. Или, если силы не на то, — 20 минут курса по SMM. Не оба разом.\n",
        },
        {
          text: "• Вечер, 20:00 — «Выписать 5 вещей, которым завидую, и что за этим стоит». Тихое дело, под вечер годится.\n",
        },
        {
          text: "• 21:30 — чтение «Пропаганды», 20–30 страниц от закладки на 50-й. Час из привычки сегодня честнее не обещать.\n",
        },
        {
          text: "• 22:30 — «Без ленты после 22:30», 23:45 — напоминание к «Отбой до 00:30».\n\n",
        },
        {
          text: "Три задачи из пяти, арифметику по макбуку и «Выбрать инструмент» осмелюсь предложить не тащить на сегодня, а разложить на 25–27 декабря — по одной в день.\n\n",
        },
        { text: "И одно наблюдение вслух: в " },
        { text: "Привычках", href: "/habits" },
        {
          text: " у вас одиннадцать дел, и сегодня закрыта только часть. Вечером стоит отметить оставшиеся и поставить чек-ин.",
        },
      ],
    },
  ];
}

export function createDemoDataset(): Dataset {
  const habits: Habit[] = [
    habit("h1", "Отбой до 00:30", "moon", "2026-12-06"),
    habit("h2", "Без ленты после 22:30", "phone", "2026-12-06"),
    habit("h3", "Отдых", "palmtree", "2026-12-07"),
    habit("h4", "просыпаться в 6 часов утра", "sunrise", "2026-12-10"),
    habit("h5", "каждое утро начинать с медитации", "spark", "2026-12-13", "g-order"),
    habit("h6", "пройти новый курс по SMM", "book", "2026-12-13"),
    habit("h7", "начать привлекать каждый день новых клиентов", "users", "2026-12-14"),
    habit("h8", "чтение 1 час в день", "library", "2026-12-14"),
    habit("h9", "правильное питание для получения энергии", "leaf", "2026-12-14"),
    habit("h10", "Витамины", "pill", "2026-12-12"),
    habit("h11", "Вечерний ритуал", "lamp", "2026-12-13"),
  ];

  const ratings = monthDates(2026, 11)
    .filter((date) => date < DEMO_TODAY)
    .map((date, index) => ({
      date,
      mood: [4, 3, 4, 5, 3, 4, 4, 3, 2, 4, 3, 4][index % 12],
      sleep: [3, 4, 4, 3, 5, 4, 3, 4, 4, 2, 3, 4][index % 12],
    }));

  return {
    profile: { name: "Каролина" },
    habits,
    logs: buildLogs(habits),
    ratings,
    tasks: [
      {
        id: "t1",
        title: "Перенести весь список в выбранный инструмент и убрать дубли из заметок",
        date: "2026-12-04",
        time: "20:00",
        done: false,
        goalId: "g-order",
      },
      {
        id: "t2",
        title: "Выбрать инструмент",
        date: "2026-12-04",
        time: "20:00",
        done: false,
        goalId: "g-order",
      },
      {
        id: "t3",
        title: "Выписать 5 вещей, которым завидую, и что за этим стоит",
        date: "2026-12-04",
        time: "20:00",
        done: false,
        goalId: null,
      },
      {
        id: "t4",
        title: "Разобрать, что стоит за отношением к внешности",
        date: "2026-12-04",
        time: "20:00",
        done: false,
        goalId: null,
      },
      {
        id: "t5",
        title: "Посчитать, сколько откладывать на макбук",
        date: "2026-12-04",
        time: "20:00",
        done: false,
        goalId: "g-mac",
      },
    ],
    goals: [
      {
        id: "g-order",
        title: "Порядок в делах",
        stages: [
          {
            id: "g-order-s1",
            title: "Собрать всё в одном месте",
            steps: [
              { id: "g-order-1", title: "Выбрать инструмент", done: false },
              {
                id: "g-order-2",
                title: "Перенести весь список и убрать дубли из заметок",
                done: false,
              },
            ],
          },
        ],
      },
      {
        id: "g-mac",
        title: "Накопить на макбук",
        stages: [
          {
            id: "g-mac-s1",
            title: "Понять сумму",
            steps: [
              { id: "g-mac-1", title: "Посчитать, сколько откладывать", done: false },
              { id: "g-mac-2", title: "Завести счёт-накопление", done: false },
            ],
          },
        ],
      },
    ],
    accounts: [],
    savings: [{ id: "save-mac", title: "Накопить на макбук", target: 200000, saved: 0 }],
    diary: [
      {
        id: "d1",
        date: "2026-12-06",
        text: "Начала отмечать вечерние привычки. Хочется не срываться после десяти.",
        mood: 3,
        energy: 3,
      },
    ],
    messages: demoMessages(),
    calls: [
      {
        id: "call-1",
        title: "Побудка · Напоминание «зачем»",
        subtitle: "Разговор · 11 реплик",
        time: "1:35",
        failed: true,
      },
    ],
  };
}

export function createPersonalDataset(): Dataset {
  return {
    profile: { name: "" },
    habits: [],
    logs: [],
    ratings: [],
    tasks: [],
    goals: [],
    accounts: [],
    savings: [],
    diary: [],
    messages: [],
    calls: [],
  };
}

export function weekdayLabelsForMonth(year: number, monthIndex: number): string[] {
  return monthDates(year, monthIndex).map((date) => String(weekdayOf(date)));
}

export function yesterdayOf(today: string): string {
  return addDays(today, -1);
}
