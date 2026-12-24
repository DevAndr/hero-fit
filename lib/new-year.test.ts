import { describe, expect, it } from "vitest";
import { newYearMode, showNewYear } from "./new-year";

describe("Новогоднее оформление", () => {
  it.each([
    ["2026-12-14", false],
    ["2026-12-15", true],
    ["2026-12-31", true],
    ["2027-01-01", true],
    ["2027-01-14", true],
    ["2027-01-15", false],
    ["2027-12-15", true],
  ] as const)("автоматический режим %s", (day, visible) => {
    expect(showNewYear("auto", day)).toBe(visible);
  });

  it("ручной выбор важнее даты", () => {
    expect(showNewYear(newYearMode("on"), "2027-07-01")).toBe(true);
    expect(showNewYear(newYearMode("off"), "2026-12-31")).toBe(false);
  });

  it("без сохранённого выбора и при неизвестном значении действует календарь", () => {
    expect(newYearMode()).toBe("auto");
    expect(newYearMode("unknown")).toBe("auto");
  });
});
