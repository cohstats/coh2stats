import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class MatchPage extends BasePage {
  readonly details: Locator;

  constructor(page: Page) {
    super(page);
    this.details = page.getByTestId("match-details");
  }

  /**
   * Match IDs are never hard-coded (matches expire after 30 days); tests reach a match by
   * following a link. The details link opens a new tab, so follow it in the current page.
   */
  async followLink(link: Locator) {
    const href = await link.getAttribute("href");
    expect(href, "match link has no href").toMatch(/^\/matches\/\d+$/);
    await this.page.goto(href!);
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/matches\/\d+$/);
    await this.expectTableRows(this.details);
  }
}
