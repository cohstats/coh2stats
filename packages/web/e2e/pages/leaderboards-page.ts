import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Random team Leaderboard types; ranked per Faction. */
export type RandomTeamType = "1v1" | "2v2" | "3v3" | "4v4";
/** Arranged team Leaderboard types; ranked per Side. */
export type ArrangedTeamType = "team2" | "team3" | "team4";
export type LeaderboardType = RandomTeamType | ArrangedTeamType;

/** Faction values as used in the `race` URL parameter. */
export type LeaderboardFaction = "wehrmacht" | "wgerman" | "soviet" | "usf" | "british";
/** Side values as used in the `race` URL parameter for Arranged team leaderboards. */
export type LeaderboardSide = "axis" | "allies";

export class LeaderboardsPage extends BasePage {
  readonly leaderboardTypeSelect: Locator;
  readonly factionSelect: Locator;
  readonly table: Locator;

  constructor(page: Page) {
    super(page);
    this.leaderboardTypeSelect = page.getByTestId("leaderboards-type-select");
    this.factionSelect = page.getByTestId("leaderboards-faction-select");
    this.table = page.getByTestId("leaderboards-table");
  }

  async goto(
    params: { type?: LeaderboardType; faction?: LeaderboardFaction | LeaderboardSide } = {},
  ) {
    const search = new URLSearchParams();
    if (params.type) search.set("type", params.type);
    // `race` is the existing URL parameter name for the Faction / Side.
    if (params.faction) search.set("race", params.faction);
    const query = search.toString();
    await this.page.goto(`/leaderboards${query ? `?${query}` : ""}`);
  }

  async selectLeaderboardType(type: LeaderboardType) {
    await this.selectOption(this.leaderboardTypeSelect, "leaderboards-type-option", type);
    await expect(this.page).toHaveURL(new RegExp(`[?&]type=${type}(&|$)`));
  }

  /** Selects a Faction (Random team) or a Side (Arranged team). */
  async selectFaction(faction: LeaderboardFaction | LeaderboardSide) {
    await this.selectOption(this.factionSelect, "leaderboards-faction-option", faction);
    await expect(this.page).toHaveURL(new RegExp(`[?&]race=${faction}(&|$)`));
  }

  async expectLoaded() {
    await expect(this.leaderboardTypeSelect).toBeVisible();
    await expect(this.factionSelect).toBeVisible();
    await this.expectTableRows(this.table);
  }
}
