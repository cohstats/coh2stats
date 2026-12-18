import { test } from "../fixtures";

test.describe("leaderboards", () => {
  test("switch Random team Leaderboard type and Faction", async ({ leaderboardsPage }) => {
    await leaderboardsPage.goto({ type: "1v1", faction: "soviet" });
    await leaderboardsPage.expectLoaded();

    await leaderboardsPage.selectLeaderboardType("2v2");
    await leaderboardsPage.expectLoaded();

    await leaderboardsPage.selectFaction("wgerman");
    await leaderboardsPage.expectLoaded();
  });

  test("Arranged team Leaderboard type shows rows per Side", async ({ leaderboardsPage }) => {
    await leaderboardsPage.goto();
    await leaderboardsPage.expectLoaded();

    // Switching to an Arranged team type switches the Faction filter to a Side (Axis).
    await leaderboardsPage.selectLeaderboardType("team2");
    await leaderboardsPage.expectLoaded();

    await leaderboardsPage.selectFaction("allies");
    await leaderboardsPage.expectLoaded();

    await leaderboardsPage.selectFaction("axis");
    await leaderboardsPage.expectLoaded();
  });
});
