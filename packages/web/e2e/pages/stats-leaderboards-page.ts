import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class StatsLeaderboardsPage extends BasePage {
  readonly tables: Locator;

  constructor(page: Page) {
    super(page);
    this.tables = page.getByTestId("stats-leaderboards-tables");
  }

  async goto() {
    await this.page.goto("/stats/leaderboards");
  }

  async expectLoaded() {
    await this.expectTableRows(this.tables);
  }
}
