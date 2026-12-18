import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class SearchPage extends BasePage {
  readonly searchBox: Locator;
  readonly playerResults: Locator;

  constructor(page: Page) {
    super(page);
    this.searchBox = page.getByTestId("search-input").getByRole("searchbox");
    this.playerResults = page.getByTestId("search-player-results");
  }

  async goto(params: { query?: string } = {}) {
    await this.page.goto(
      `/search${params.query ? `?q=${encodeURIComponent(params.query)}` : ""}`,
    );
  }

  async search(query: string) {
    await (await this.whenHydrated(this.searchBox)).fill(query);
    await this.searchBox.press("Enter");
    await expect(this.page).toHaveURL(/\/search\?q=/);
  }

  /** A player card in the search results, identified by steamid. */
  playerCard(steamid: string): Locator {
    return this.playerResults
      .getByTestId("search-player-card")
      .and(this.page.locator(`[data-steamid="${steamid}"]`));
  }

  async expectLoaded() {
    await expect(this.searchBox).toBeVisible();
  }
}
