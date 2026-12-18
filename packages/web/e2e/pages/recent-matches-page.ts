import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class RecentMatchesPage extends BasePage {
  readonly table: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByTestId("recent-matches-table");
  }

  async goto() {
    await this.page.goto("/recent-matches");
  }

  /** Expands the first match row and returns its "full details page" link. */
  async expandFirstMatch(): Promise<Locator> {
    await this.expectTableRows(this.table);
    await this.dataRows(this.table).first().getByRole("button", { name: "Expand row" }).click();
    const link = this.table.getByTestId("expanded-match-details-link").first();
    await expect(link).toBeVisible();
    return link;
  }

  async expectLoaded() {
    await this.expectTableRows(this.table);
  }
}
