import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class LiveMatchesPage extends BasePage {
  readonly table: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByTestId("live-matches-table");
  }

  async goto() {
    await this.page.goto("/live-matches");
  }

  async expectLoaded() {
    // Live games come and go; at quiet hours a mode can legitimately have no games in
    // progress, so only require the table itself, not rows.
    await expect(this.table.getByRole("table").first()).toBeVisible();
    await expect(this.table.locator('[aria-busy="true"]')).toHaveCount(0);
  }
}
