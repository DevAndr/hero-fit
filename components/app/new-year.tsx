"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Snowflake } from "lucide-react";
import { NEW_YEAR_COOKIE, newYearMode, showNewYear, type NewYearMode } from "@/lib/new-year";
import { cn } from "@/lib/utils";
import winter from "./new-year.module.css";

const DecorContext = createContext<{ mode: NewYearMode; change: (mode: NewYearMode) => void } | null>(null);

/** Сервер сразу отдаёт нужный вид кабинета. При смене режима не перезагружаем страницу. */
export function NewYearShell({ initial, today, className, children }: {
  initial: NewYearMode;
  today: string;
  className: string;
  children: ReactNode;
}) {
  const [mode, setMode] = useState(initial);
  function change(next: NewYearMode) {
    setMode(next);
    document.cookie = `${NEW_YEAR_COOKIE}=${next}; path=/; max-age=${next === "auto" ? 0 : 31536000}; samesite=lax`;
  }

  return (
    <DecorContext.Provider value={{ mode, change }}>
      <div className={cn(className, showNewYear(mode, today) && winter.festive)}>{children}</div>
    </DecorContext.Provider>
  );
}

export function NewYearSetting() {
  const decor = useContext(DecorContext);
  if (!decor) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
      <div>
        <label htmlFor="new-year" className="flex items-center gap-2 text-sm font-medium">
          <Snowflake className="size-4 text-primary" aria-hidden />
          Новогоднее оформление
        </label>
        <p id="new-year-hint" className="mt-1 text-xs text-muted-foreground">
          Автоматически с 15 декабря по 14 января
        </p>
      </div>
      <select
        id="new-year"
        aria-describedby="new-year-hint"
        className="h-10 cursor-pointer rounded-lg border bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
        value={decor.mode}
        onChange={(event) => decor.change(newYearMode(event.target.value))}
      >
        <option value="auto">Авто</option>
        <option value="on">Включено</option>
        <option value="off">Выключено</option>
      </select>
    </div>
  );
}
