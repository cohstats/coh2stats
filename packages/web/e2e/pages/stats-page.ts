import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Stats frequency, as used in the `range` URL parameter. */
export type StatsFrequency = "daily" | "week" | "month" | "range";
/** Stats game type, as used in the `type` URL parameter. */
export type StatsType = "general" | "1v1" | "2v2" | "3v3" | "4v4";

export class StatsPage extends BasePage {
  readonly frequencySelect: Locator;
  readonly content: Locator;
  readonly chartCards: Locator;

  constructor(page: Page) {
    super(page);
    this.frequencySelect = page.getByTestId("stats-frequency-select");
    this.content = page.getByTestId("stats-content");
    this.chartCards = this.content.getByTestId("stats-chart-card");
  }

  /** `timeStamp` is a unix timestamp in seconds (start of the day / week / month, UTC). */
  async goto(params: { frequency?: StatsFrequency; timeStamp?: number; type?: StatsType } = {}) {
    const search = new URLSearchParams();
    if (params.frequency) search.set("range", params.frequency);
    if (params.timeStamp !== undefined) search.set("timeStamp", `${params.timeStamp}`);
    if (params.type) search.set("type", params.type);
    const query = search.toString();
    await this.page.goto(`/stats${query ? `?${query}` : ""}`);
  }

  async selectFrequency(frequency: StatsFrequency) {
    await this.selectOption(this.frequencySelect, "stats-frequency-option", frequency);
    await expect(this.page).toHaveURL(new RegExp(`[?&]range=${frequency}(&|$)`));
  }

  async expectLoaded() {
    await expect(this.frequencySelect).toBeVisible();
    await expect(this.content.locator('[aria-busy="true"]')).toHaveCount(0);
    await this.expectChartsRendered(this.chartCards);
  }
}
