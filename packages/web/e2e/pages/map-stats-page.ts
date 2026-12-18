import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Random team Leaderboard types the map stats cover, as used in the `type` URL parameter. */
export type MapStatsType = "1v1" | "2v2" | "3v3" | "4v4";
const mapStatsTypeLabels: Record<MapStatsType, string> = {
  "1v1": "1 vs 1",
  "2v2": "2 vs 2",
  "3v3": "3 vs 3",
  "4v4": "4 vs 4",
};

export class MapStatsPage extends BasePage {
  readonly chartCards: Locator;
  readonly leaderboardTypeRadio: Locator;
  readonly mapSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.chartCards = page.getByTestId("map-stats-chart-card");
    this.leaderboardTypeRadio = page.getByTestId("map-stats-type-radio");
    this.mapSelect = page.getByTestId("map-stats-map-select");
  }

  /** `timeStamp` is a unix timestamp in seconds of the start of the month, UTC. */
  async goto(params: { timeStamp?: number; type?: MapStatsType } = {}) {
    const search = new URLSearchParams();
    if (params.timeStamp !== undefined) {
      search.set("range", "month");
      search.set("timeStamp", `${params.timeStamp}`);
    }
    if (params.type) search.set("type", params.type);
    const query = search.toString();
    await this.page.goto(`/map-stats${query ? `?${query}` : ""}`);
  }

  /** antd radio buttons hide the native input, so click the (static) button label. */
  async selectLeaderboardType(type: MapStatsType) {
    const typeButton = this.leaderboardTypeRadio.getByText(mapStatsTypeLabels[type], {
      exact: true,
    });
    await (await this.whenHydrated(typeButton)).click();
    await expect(this.page).toHaveURL(new RegExp(`[?&]type=${type}(&|$)`));
  }

  /**
   * Picks a map in the map selector other than the selected one and returns its value. Map names
   * come from the analysed games, so the test does not name one.
   */
  async selectAnotherMap(): Promise<string> {
    const current = new URL(this.page.url()).searchParams.get("map");
    await (await this.whenHydrated(this.mapSelect)).click();
    const option = this.page
      .getByTestId("map-stats-map-option")
      .and(this.page.locator(current ? `:not([data-value="${current}"])` : "*"))
      .first();
    const map = await option.getAttribute("data-value");
    expect(map, "map option has no data-value").toBeTruthy();
    await option.click();
    await expect(this.page).toHaveURL(new RegExp(`[?&]map=${map}(&|$)`));
    return map!;
  }

  async expectLoaded() {
    await this.expectChartsRendered(this.chartCards);
  }
}
