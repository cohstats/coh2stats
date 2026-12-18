import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class PlayersPage extends BasePage {
  readonly searchBox: Locator;
  readonly stats: Locator;

  constructor(page: Page) {
    super(page);
    this.searchBox = page.getByTestId("search-input").getByRole("searchbox");
    this.stats = page.getByTestId("players-stats");
  }

  async goto() {
    await this.page.goto("/players");
  }

  async expectLoaded() {
    await expect(this.searchBox).toBeVisible();
    await this.expectTableRows(this.stats);
  }
}
