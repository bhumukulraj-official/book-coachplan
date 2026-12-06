import { describe, expect, it } from "vitest";
import {
  caloriesForDay,
  currentWeek,
  emptyWeek,
  foodSchema,
  parseQuarters,
  workoutSchema,
  type Meal,
} from "./plans";

describe("CoachPlan rules", () => {
  it("validates food inputs (CP-F1-F)", () => {
    expect(
      foodSchema.safeParse({ name: "Rice", serving: "", calories: -2 }).success,
    ).toBe(false);
    expect(
      foodSchema.safeParse({ name: "Rice", serving: "1 cup", calories: 200 })
        .success,
    ).toBe(true);
  });
  it("sums quarter servings and rounds once (CPX-CALC-1)", () => {
    const meals = [
      { calories: 101, quarters: 1 },
      { calories: 105, quarters: 1 },
    ] as Meal[];
    expect(caloriesForDay(meals)).toBe(52);
    expect(caloriesForDay([])).toBe(0);
  });
  it("rejects invalid serving steps (CP-F2-F)", () => {
    expect(parseQuarters("0.25")).toBe(1);
    expect(parseQuarters("1.75")).toBe(7);
    expect(parseQuarters("0")).toBeNull();
    expect(parseQuarters("0.20")).toBeNull();
  });
  it("resolves Monday after Kolkata midnight (CPX-WEEK-1)", () => {
    expect(currentWeek(new Date("2026-12-06T18:29:59Z"))).toBe("2026-11-30");
    expect(currentWeek(new Date("2026-12-06T18:30:00Z"))).toBe("2026-12-07");
    expect(emptyWeek()).toHaveLength(7);
  });
  it("enforces workout bounds (CP-F3-F)", () => {
    expect(
      workoutSchema.safeParse({
        exercise: "Squat",
        sets: 0,
        reps: 10,
        notes: "",
      }).success,
    ).toBe(false);
    expect(
      workoutSchema.safeParse({
        exercise: "Squat",
        sets: 3,
        reps: 10,
        notes: "",
      }).success,
    ).toBe(true);
  });
});
