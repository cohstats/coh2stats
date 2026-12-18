import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";
import type { CommanderFaction } from "./commanders-page";

/** /commanders/[race]/[commanderID]: one commander with its abilities. */
export class CommanderDetailsPage extends BasePage {
  readonly details: Locator;
  readonly abilities: Locator;

  constructor(page: Page) {
    super(page);
    this.details = page.getByTestId("commander-details");
    this.abilities = this.details.getByTestId("commander-details-ability");
  }

  async goto(faction: CommanderFaction, commanderID: string) {
    await this.page.goto(`/commanders/${faction}/${commanderID}`);
  }

  async expectLoaded() {
    await expect(this.details).toBeVisible();
    await expect(this.details.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(this.abilities.first()).toBeVisible();
  }
}
