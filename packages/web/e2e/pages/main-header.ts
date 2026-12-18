import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Top-level main menu entries, by their (static) link label. */
export type MainMenuLink =
  | "Players"
  | "Leaderboards"
  | "Live Games"
  | "Commanders"
  | "Intel Bulletins"
  | "Desktop App";

export type Theme = "light" | "dark";

/** The header shown on every page: main menu, global search and theme toggle. */
export class MainHeader extends BasePage {
  readonly menu: Locator;
  readonly searchBox: Locator;
  readonly themeToggle: Locator;

  constructor(page: Page) {
    super(page);
    this.menu = page.getByTestId("main-header-menu");
    this.searchBox = page.getByTestId("header-search").getByRole("searchbox");
    this.themeToggle = page.getByTestId("theme-toggle");
  }

  menuLink(name: MainMenuLink): Locator {
    return this.menu.getByRole("link", { name, exact: true });
  }

  async navigateTo(name: MainMenuLink) {
    await this.menuLink(name).click();
  }

  async search(query: string) {
    await this.searchBox.fill(query);
    await this.searchBox.press("Enter");
    await expect(this.page).toHaveURL(/\/search\?q=/);
  }

  /** The active theme, as next-themes writes it to `<html data-theme>`. */
  get currentTheme(): Locator {
    return this.page.locator("html");
  }

  async expectTheme(theme: Theme) {
    await expect(this.currentTheme).toHaveAttribute("data-theme", theme);
  }

  async toggleTheme() {
    await this.themeToggle.click();
  }

  async expectLoaded() {
    await expect(this.menu.getByRole("menu").first()).toBeVisible();
    await expect(this.searchBox).toBeVisible();
    await expect(this.themeToggle).toBeVisible();
  }
}
