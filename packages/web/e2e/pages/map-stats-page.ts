import type { Locator, Page } from "@playwright/test";
import { BasePage } from "./base-page";

export class MapStatsPage extends BasePage {
  readonly chartCards: Locator;

  constructor(page: Page) {
    super(page);
    this.chartCards = page.getByTestId("map-stats-chart-card");
  }

  /** `timeStamp` is a unix timestamp in seconds of the start of the month, UTC. */
  async goto(params: { timeStamp?: number } = {}) {
    const query =
      params.timeStamp !== undefined ? `?range=month&timeStamp=${params.timeStamp}` : "";
    await this.page.goto(`/map-stats${query}`);
  }

  async expectLoaded() {
    await this.expectChartsRendered(this.chartCards);
  }
}
