import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class BulletinsPage extends BasePage {
  readonly table: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByTestId("bulletins-table");
  }

  async goto() {
    await this.page.goto("/bulletins");
  }

  async expectLoaded() {
    await this.expectTableRows(this.table);
  }
}
