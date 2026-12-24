import { expect, test } from "@playwright/test";
import { registerUser } from "./helpers";

const html = (page: import("@playwright/test").Page) => page.locator("html");

test("new year: decoration persists independently of the theme and can be reset", async ({ page }) => {
  await registerUser(page);
  await page.goto("/settings");
  const decor = page.getByRole("combobox", { name: "Новогоднее оформление" });
  await expect(decor).toHaveValue("auto");
  await decor.selectOption("off");
  await page.reload();
  await expect(decor).toHaveValue("off");
  await decor.selectOption("on");
  await page.getByRole("radio", { name: "Тёмная" }).click();
  await page.goto("/dashboard");
  const hero = page.getByRole("region", { name: "Сегодня", exact: true });
  await expect(html(page)).toHaveClass(/\bdark\b/);
  await expect(hero.getByRole("link", { name: "Начать тренировку" })).toBeVisible();
  const scene = () => hero.evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
  await expect.poll(scene).toContain("alpine");
  await expect.poll(() => hero.evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe("none");
  // Встроенный SVG переключается фрагментом URL. Проверяем и собранный CSS, и реальные огоньки.
  const main = page.getByRole("main");
  const garland = () => main.evaluate((el) => getComputedStyle(el).backgroundImage);
  await expect.poll(garland).toContain("lights.svg");
  expect(await garland()).not.toContain("#twinkle");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(garland).toContain("lights.svg#twinkle");
  const { x, y } = (await main.boundingBox())!;
  const lights = () => page.screenshot({ clip: { x, y, width: 216, height: 20 } });
  const frame = await lights();
  await expect.poll(async () => (await lights()).equals(frame)).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(garland).not.toContain("#twinkle");
  await page.goto("/settings");
  await decor.selectOption("off");
  await page.goto("/dashboard");
  await expect.poll(scene).toBe("none");
  await expect.poll(garland).toBe("none");
  await page.goto("/settings");
  await decor.selectOption("auto");
  await page.reload();
  await expect(decor).toHaveValue("auto");
});

test("theme: follows the OS by default, switch in settings persists, system follows OS", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await registerUser(page);
  // По умолчанию — как в системе
  await expect(html(page)).toHaveClass(/\blight\b/);

  await page.goto("/settings");
  const theme = page.getByRole("radiogroup", { name: "Тема" });
  await expect(theme.getByRole("radio", { name: "Системная" })).toBeChecked();

  await theme.getByRole("radio", { name: "Светлая" }).click();
  await expect(html(page)).toHaveClass(/\blight\b/);
  await page.reload();
  await expect(html(page)).toHaveClass(/\blight\b/);
  await expect(page.getByRole("radiogroup", { name: "Тема" }).getByRole("radio", { name: "Светлая" })).toBeChecked();

  // Выбор действует на всём приложении
  await page.goto("/dashboard");
  await expect(html(page)).toHaveClass(/\blight\b/);

  // «Системная» — следует prefers-color-scheme
  await page.goto("/settings");
  await page.getByRole("radiogroup", { name: "Тема" }).getByRole("radio", { name: "Системная" }).click();
  await expect(html(page)).toHaveClass(/\blight\b/);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html(page)).toHaveClass(/\bdark\b/);
});
