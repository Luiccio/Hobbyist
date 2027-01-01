import { formatLongDate, formatShortDate } from "./dates";
import type { Dataset, TextPart } from "./types";

function link(label: string, href: string): TextPart {
  return { text: label, href };
}

function text(value: string): TextPart {
  return { text: value };
}

export function replyTo(input: string, data: Dataset, today: string): TextPart[] {
  const query = input.trim().toLowerCase();
  const name = data.profile.name.trim() || "друг";
  const overdue = data.tasks.filter((task) => !task.done && task.date < today);
  const todayTasks = data.tasks.filter((task) => !task.done && task.date === today);
  const openHabits = data.habits.filter((habit) => {
    const log = data.logs.find((item) => item.habitId === habit.id && item.date === today);
    return !log || (log.status !== "done" && log.status !== "unplanned");
  });
  const lastDiary = [...data.diary].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const rating = data.ratings.find((item) => item.date === today);
  const mac = data.savings[0];

  if (!query) {
    return [text("Напишите, с чего начать: план дня, привычки, планер или дневник.")];
  }

  if (query.includes("план") || query.includes("сегодня") || query.includes("день")) {
    const parts: TextPart[] = [
      text(`Позвольте доложить, что я увидел в записях, ${name}.\n\n`),
      text(`На ${formatLongDate(today)} в `),
      link("Планере", "/planner"),
    ];
    if (todayTasks.length === 0) {
      parts.push(text(" нет ни одной задачи на сегодня."));
    } else {
      parts.push(text(` ${todayTasks.length} задач на сегодня.`));
    }
    if (overdue.length > 0) {
      parts.push(
        text(
          ` Зато висят ${overdue.length} просроченных. Если перенести их разом, вечер выйдет не планом, а наказанием.\n\n`,
        ),
      );
    } else {
      parts.push(text(" Просроченных задач нет.\n\n"));
    }
    parts.push(text("План на день — по вашим силам:\n"));
    const morningHabits = data.habits.filter((habit) =>
      /утр|витамин|медитац|просып/i.test(habit.title),
    );
    const eveningHabits = data.habits.filter((habit) =>
      /отбой|лент|вечер/i.test(habit.title),
    );
    const morning = (morningHabits.length ? morningHabits : data.habits.slice(0, 2))
      .slice(0, 2)
      .map((habit) => `«${habit.title}»`)
      .join(" и ");
    if (morning) {
      parts.push(text(`• Утро — ${morning}. И чек-ин: настроение и сон. В `));
      parts.push(link("Дневнике", "/diary"));
      if (!lastDiary) parts.push(text(" записей пока нет.\n"));
      else parts.push(text(` последняя запись ${formatShortDate(lastDiary.date)}.\n`));
    }
    const mainTask = overdue[0] ?? todayTasks[0];
    if (mainTask) {
      parts.push(text(`• День — «${mainTask.title}». Одна задача, не весь хвост.\n`));
    }
    if (overdue[1]) {
      parts.push(text(`• Вечер — «${overdue[1].title}». Остальное лучше разложить на следующие дни.\n`));
    }
    if (eveningHabits.length > 0) {
      parts.push(
        text(
          `• Поздний вечер — ${eveningHabits
            .slice(0, 2)
            .map((habit) => `«${habit.title}»`)
            .join(" и ")}.\n`,
        ),
      );
    }
    parts.push(text("\nИ одно наблюдение: в "));
    parts.push(link("Привычках", "/habits"));
    if (openHabits.length === 0) parts.push(text(" на сегодня всё отмечено."));
    else parts.push(text(` ещё не отмечено ${openHabits.length}.`));
    if (!rating?.mood || !rating?.sleep) {
      parts.push(text(" Чек-ин настроения и сна за сегодня ещё не стоит."));
    }
    return parts;
  }

  if (query.includes("привыч")) {
    return [
      text(`В `),
      link("Привычках", "/habits"),
      text(
        openHabits.length
          ? ` на ${formatShortDate(today)} не отмечено: ${openHabits.map((habit) => `«${habit.title}»`).join(", ")}.`
          : " на сегодня все запланированные привычки отмечены.",
      ),
    ];
  }

  if (query.includes("планер") || query.includes("задач")) {
    const lines = overdue
      .slice(0, 5)
      .map((task) => `«${task.title}» (${formatShortDate(task.date)}, ${task.time})`)
      .join("; ");
    return [
      text("В "),
      link("Планере", "/planner"),
      text(
        overdue.length
          ? ` просрочено ${overdue.length}: ${lines}.`
          : " просроченных задач нет.",
      ),
    ];
  }

  if (query.includes("дневник") || query.includes("настроен") || query.includes("сон")) {
    return [
      text("В "),
      link("Дневнике", "/diary"),
      text(
        lastDiary
          ? ` последняя запись ${formatLongDate(lastDiary.date)}. `
          : " записей пока нет. ",
      ),
      text(
        rating?.mood && rating?.sleep
          ? "Чек-ин за сегодня уже стоит."
          : "Чек-ин настроения и сна за сегодня ещё не поставлен.",
      ),
    ];
  }

  if (query.includes("финанс") || query.includes("макбук") || query.includes("накоп")) {
    return [
      text("В "),
      link("Финансах", "/finance"),
      text(
        data.accounts.length === 0
          ? " не заведено ни одного счёта, поэтому копить негде. "
          : ` счетов: ${data.accounts.length}. `,
      ),
      text(
        mac
          ? `У цели «${mac.title}» ${mac.saved.toLocaleString("ru-RU")} из ${mac.target.toLocaleString("ru-RU")}.`
          : "Цели накопления пока нет.",
      ),
    ];
  }

  if (query.includes("цел")) {
    const titles = data.goals.map((goal) => `«${goal.title}»`).join(", ");
    return [
      text("В "),
      link("Целях", "/goals"),
      text(titles ? ` сейчас ${titles}.` : " пока пусто."),
    ];
  }

  return [
    text(`${name}, я смотрю записи в `),
    link("Привычках", "/habits"),
    text(", "),
    link("Планере", "/planner"),
    text(", "),
    link("Целях", "/goals"),
    text(", "),
    link("Финансах", "/finance"),
    text(" и "),
    link("Дневнике", "/diary"),
    text(". Могу собрать план дня, разобрать просрочку или сказать, чего не хватает в чек-ине."),
  ];
}
