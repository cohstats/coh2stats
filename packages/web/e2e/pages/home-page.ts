import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class HomePage extends BasePage {
  readonly topLeaderboard: Locator;

  constructor(page: Page) {
    super(page);
    this.topLeaderboard = page.getByTestId("home-top-leaderboard");
  }

  async goto() {
    await this.page.goto("/");
  }

  async expectLoaded() {
    await this.expectTableRows(this.topLeaderboard);
  }
}
