import { z } from "zod";

export const mealTypes = ["Breakfast", "Lunch", "Snack", "Dinner"] as const;
export const foodSchema = z.object({
  name: z.string().trim().min(1).max(100),
  serving: z.string().trim().min(1).max(100),
  calories: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce.number().int().min(0).max(10000),
  ),
});
export const workoutSchema = z.object({
  exercise: z.string().trim().min(1).max(100),
  sets: z.coerce.number().int().min(1).max(20),
  reps: z.coerce.number().int().min(1).max(100),
  notes: z.string().trim().max(200),
});
export type Meal = {
  id: string;
  type: (typeof mealTypes)[number];
  foodId: string;
  name: string;
  serving: string;
  calories: number;
  quarters: number;
};
export type Workout = {
  id: string;
  exercise: string;
  sets: number;
  reps: number;
  notes: string;
};
export type Day = { meals: Meal[]; workouts: Workout[]; total: number };
export type Week = Day[];
export function emptyWeek(): Week {
  return Array.from({ length: 7 }, () => ({
    meals: [],
    workouts: [],
    total: 0,
  }));
}
export function parseQuarters(value: string): number | null {
  if (!/^(?:0|[1-9]\d{0,2})(?:\.(?:00|25|50|75))?$/.test(value)) return null;
  const [whole, decimal = "00"] = value.split(".");
  const quarters = Number(whole) * 4 + Number(decimal) / 25;
  return quarters > 0 && quarters <= 4000 ? quarters : null;
}
export function caloriesForDay(meals: Meal[]): number {
  return Math.floor(
    (meals.reduce((sum, meal) => sum + meal.calories * meal.quarters, 0) + 2) /
      4,
  );
}
export function currentWeek(now = new Date()): string {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}
export function formatQuantity(quarters: number): string {
  return String(quarters / 4);
}
