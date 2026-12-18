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
  /** The ☰ indicator that holds the menu items which don't fit the header width. */
  readonly menuOverflow: Locator;
  readonly searchBox: Locator;
  readonly themeToggle: Locator;

  constructor(page: Page) {
    super(page);
    this.menu = page.getByTestId("main-header-menu");
    this.menuOverflow = page.getByTestId("main-header-menu-overflow");
    this.searchBox = page.getByTestId("header-search").getByRole("searchbox");
    this.themeToggle = page.getByTestId("theme-toggle");
  }

  menuLink(name: MainMenuLink): Locator {
    return this.menu.getByRole("link", { name, exact: true });
  }

  /**
   * Clicks a main menu link. How many items fit the header depends on the viewport and the
   * system fonts, so a link may sit in the ☰ overflow popup (rendered outside the header).
   */
  async navigateTo(name: MainMenuLink) {
    const inlineLink = this.menuLink(name);
    const overflowLink = this.page
      .getByRole("menu")
      .getByRole("link", { name, exact: true })
      .filter({ visible: true });

    // antd re-measures the menu after hydration and resizes, so an item that is inline at first
    // can move into the overflow a moment later. Retry the whole decision until a click lands.
    await expect(async () => {
      if (await inlineLink.isVisible()) {
        await inlineLink.click({ timeout: 2_000 });
        return;
      }
      await this.menuOverflow.hover({ timeout: 2_000 });
      await overflowLink.click({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
  }

  async search(query: string) {
    await (await this.whenHydrated(this.searchBox)).fill(query);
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
    await (await this.whenHydrated(this.themeToggle)).click();
  }

  async expectLoaded() {
    await expect(this.menu.getByRole("menu").first()).toBeVisible();
    await expect(this.searchBox).toBeVisible();
    await expect(this.themeToggle).toBeVisible();
  }
}
