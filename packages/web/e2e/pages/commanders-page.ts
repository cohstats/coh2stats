import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Faction values as used in the commanders URL (`/commanders/[race]`). */
export type CommanderFaction = "wermacht" | "wgerman" | "soviet" | "usf" | "british";

export class CommandersPage extends BasePage {
  readonly factionLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.factionLinks = page.getByTestId("commanders-faction-link");
  }

  async goto() {
    await this.page.goto("/commanders");
  }

  factionLink(faction: CommanderFaction): Locator {
    return this.factionLinks.and(this.page.locator(`[data-faction="${faction}"]`));
  }

  async expectLoaded() {
    await expect(this.factionLinks).toHaveCount(5);
    await expect(this.factionLinks.first()).toBeVisible();
  }
}
