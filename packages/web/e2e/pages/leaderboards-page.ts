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

/** Static labels the selects show for each value. */
const leaderboardTypeLabels: Record<LeaderboardType, string> = {
  "1v1": "1v1",
  "2v2": "2v2",
  "3v3": "3v3",
  "4v4": "4v4",
  team2: "Team of 2",
  team3: "Team of 3",
  team4: "Team of 4",
};
const factionLabels: Record<LeaderboardFaction | LeaderboardSide, string> = {
  wehrmacht: "Wehrmacht",
  wgerman: "OKW",
  soviet: "Soviet",
  usf: "USF",
  british: "British",
  axis: "Axis",
  allies: "Allies",
};

export class LeaderboardsPage extends BasePage {
  readonly leaderboardTypeSelect: Locator;
  readonly factionSelect: Locator;
  readonly table: Locator;
  /** Player name links in the table; each carries `data-steamid`. */
  readonly playerLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.leaderboardTypeSelect = page.getByTestId("leaderboards-type-select");
    this.factionSelect = page.getByTestId("leaderboards-faction-select");
    this.table = page.getByTestId("leaderboards-table");
    this.playerLinks = this.table.getByTestId("leaderboards-player-link");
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

  /** Opens the profile of the first player in the table and returns their steamid. */
  async openFirstPlayer(): Promise<string> {
    await this.expectTableRows(this.table);
    const link = this.playerLinks.first();
    const steamid = await link.getAttribute("data-steamid");
    expect(steamid, "player link has no data-steamid").toMatch(/^\d+$/);
    await link.click();
    await expect(this.page).toHaveURL(new RegExp(`/players/${steamid}`));
    return steamid!;
  }

  /** The selects show the given Leaderboard type and Faction / Side. */
  async expectSelection(type: LeaderboardType, faction: LeaderboardFaction | LeaderboardSide) {
    await expect(this.leaderboardTypeSelect).toContainText(leaderboardTypeLabels[type]);
    await expect(this.factionSelect).toContainText(factionLabels[faction]);
  }

  async expectLoaded() {
    await expect(this.leaderboardTypeSelect).toBeVisible();
    await expect(this.factionSelect).toBeVisible();
    await this.expectTableRows(this.table);
  }
}
