export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type WeeklyDay = (typeof WEEK_DAYS)[number];

const JS_DAY_TO_WEEK_DAY: Record<number, WeeklyDay> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

export interface WeeklyTodoPoint {
  day: WeeklyDay;
  count: number;
}

export const SAMPLE_WEEKLY_TODO_POINTS: WeeklyTodoPoint[] = [
  { day: "Mon", count: 3 },
  { day: "Tue", count: 5 },
  { day: "Wed", count: 2 },
  { day: "Thu", count: 6 },
  { day: "Fri", count: 4 },
  { day: "Sat", count: 2 },
  { day: "Sun", count: 1 },
];

export function buildWeeklyTodoCounts<T extends { date?: string | Date; createdAt?: string | Date; updatedAt?: string | Date }>(
  todos: T[],
): WeeklyTodoPoint[] {
  const counts: WeeklyTodoPoint[] = WEEK_DAYS.map((day) => ({ day, count: 0 }));

  todos.forEach((todo) => {
    const sourceDate = todo.date ?? todo.createdAt ?? todo.updatedAt;
    if (!sourceDate) return;

    const dateValue = new Date(sourceDate as string | number | Date);
    if (Number.isNaN(dateValue.getTime())) return;

    const dayName = JS_DAY_TO_WEEK_DAY[dateValue.getDay()];
    const index = counts.findIndex((item) => item.day === dayName);
    if (index !== -1) {
      counts[index].count += 1;
    }
  });

  return counts;
}

export function buildWeeklyChartHeights(points: WeeklyTodoPoint[]) {
  const maxCount = Math.max(...points.map((point) => point.count), 1);
  return points.map((point) => ({
    ...point,
    heightPercent:
      point.count > 0 ? Math.max(Math.round((point.count / maxCount) * 100), 16) : 6,
  }));
}
