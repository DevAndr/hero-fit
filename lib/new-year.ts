export const NEW_YEAR_COOKIE = "hf_new_year";
export type NewYearMode = "auto" | "on" | "off";

export function newYearMode(value?: string): NewYearMode {
  return value === "on" || value === "off" ? value : "auto";
}

/** today — местный календарный день из recordDailyVisit (YYYY-MM-DD). */
export function showNewYear(mode: NewYearMode, today: string): boolean {
  if (mode !== "auto") return mode === "on";
  const monthDay = today.slice(5);
  return monthDay >= "12-15" || monthDay <= "01-14";
}
