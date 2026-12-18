import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class BulletinsPage extends BasePage {
  readonly table: Locator;
  readonly searchBox: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByTestId("bulletins-table");
    this.searchBox = this.table.getByTestId("bulletins-search").getByRole("textbox");
  }

  async goto(params: { search?: string } = {}) {
    await this.page.goto(
      `/bulletins${params.search ? `?search=${encodeURIComponent(params.search)}` : ""}`,
    );
  }

  /** Data rows of the bulletins table (current page). */
  get rows(): Locator {
    return this.dataRows(this.table);
  }

  async search(name: string) {
    await (await this.whenHydrated(this.searchBox)).fill(name);
    await expect(this.page).toHaveURL(/[?&]search=/);
  }

  async expectLoaded() {
    await this.expectTableRows(this.table);
  }
}
