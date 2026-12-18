import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Stats frequency, as used in the `range` URL parameter. */
export type StatsFrequency = "daily" | "week" | "month" | "range";
/** Stats game type, as used in the `type` URL parameter. */
export type StatsType = "general" | "1v1" | "2v2" | "3v3" | "4v4";
/** Faction values as used in the stats `race` URL parameter. */
export type StatsFaction = "wermacht" | "wgerman" | "soviet" | "usf" | "british";

/** Static labels of the Leaderboard type / Faction radio buttons. */
const statsTypeLabels: Record<StatsType, string> = {
  general: "General",
  "1v1": "1 vs 1",
  "2v2": "2 vs 2",
  "3v3": "3 vs 3",
  "4v4": "4 vs 4",
};
const statsFactionLabels: Record<StatsFaction, string> = {
  wermacht: "Wehrmacht",
  wgerman: "WGerman",
  soviet: "Soviet",
  usf: "USF",
  british: "British",
};

export class StatsPage extends BasePage {
  readonly frequencySelect: Locator;
  readonly content: Locator;
  readonly chartCards: Locator;
  readonly leaderboardTypeRadio: Locator;
  readonly factionRadio: Locator;

  constructor(page: Page) {
    super(page);
    this.frequencySelect = page.getByTestId("stats-frequency-select");
    this.content = page.getByTestId("stats-content");
    this.chartCards = this.content.getByTestId("stats-chart-card");
    this.leaderboardTypeRadio = this.content.getByTestId("stats-type-radio");
    this.factionRadio = this.content.getByTestId("stats-faction-radio");
  }

  /** `timeStamp` is a unix timestamp in seconds (start of the day / week / month, UTC). */
  async goto(
    params: {
      frequency?: StatsFrequency;
      timeStamp?: number;
      type?: StatsType;
      faction?: StatsFaction;
    } = {},
  ) {
    const search = new URLSearchParams();
    if (params.frequency) search.set("range", params.frequency);
    if (params.timeStamp !== undefined) search.set("timeStamp", `${params.timeStamp}`);
    if (params.type) search.set("type", params.type);
    // `race` is the existing URL parameter name for the Faction.
    if (params.faction) search.set("race", params.faction);
    const query = search.toString();
    await this.page.goto(`/stats${query ? `?${query}` : ""}`);
  }

  async selectFrequency(frequency: StatsFrequency) {
    await this.selectOption(this.frequencySelect, "stats-frequency-option", frequency);
    await expect(this.page).toHaveURL(new RegExp(`[?&]range=${frequency}(&|$)`));
  }

  /** antd radio buttons hide the native input, so click the (static) button label. */
  async selectLeaderboardType(type: StatsType) {
    const typeButton = this.leaderboardTypeRadio.getByText(statsTypeLabels[type], {
      exact: true,
    });
    await (await this.whenHydrated(typeButton)).click();
    await expect(this.page).toHaveURL(new RegExp(`[?&]type=${type}(&|$)`));
  }

  async selectFaction(faction: StatsFaction) {
    const factionButton = this.factionRadio.getByText(statsFactionLabels[faction], {
      exact: true,
    });
    await (await this.whenHydrated(factionButton)).click();
    await expect(this.page).toHaveURL(new RegExp(`[?&]race=${faction}(&|$)`));
  }

  async expectLoaded() {
    await expect(this.frequencySelect).toBeVisible();
    await expect(this.content.locator('[aria-busy="true"]')).toHaveCount(0);
    await this.expectChartsRendered(this.chartCards);
  }
}
