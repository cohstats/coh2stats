import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";
import type { CommanderFaction } from "./commanders-page";

export class CommandersFactionPage extends BasePage {
  readonly commanders: Locator;

  constructor(page: Page) {
    super(page);
    this.commanders = page.getByTestId("commanders-list-item");
  }

  async goto(faction: CommanderFaction) {
    await this.page.goto(`/commanders/${faction}`);
  }

  async expectLoaded() {
    await expect(this.commanders.first()).toBeVisible();
  }
}
