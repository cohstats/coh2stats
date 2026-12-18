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

  /** Opens the first commander in the list and returns its commander ID. */
  async openFirstCommander(): Promise<string> {
    const commander = this.commanders.first();
    const commanderID = await commander.getAttribute("data-commander-id");
    expect(commanderID, "commander link has no data-commander-id").toMatch(/^\d+$/);
    await commander.click();
    await expect(this.page).toHaveURL(new RegExp(`/commanders/[a-z]+/${commanderID}$`));
    return commanderID!;
  }

  async expectLoaded() {
    await expect(this.commanders.first()).toBeVisible();
  }
}
