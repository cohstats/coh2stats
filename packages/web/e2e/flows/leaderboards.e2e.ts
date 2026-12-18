import { test, expect } from "../fixtures";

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

  test("a deep link restores the selected Leaderboard type and Side", async ({
    leaderboardsPage,
  }) => {
    await leaderboardsPage.goto({ type: "team3", faction: "allies" });
    await leaderboardsPage.expectLoaded();
    await leaderboardsPage.expectSelection("team3", "allies");
  });

  test("click a player in the leaderboard to open their profile", async ({
    page,
    leaderboardsPage,
    playerPage,
  }) => {
    await leaderboardsPage.goto({ type: "1v1", faction: "british" });
    await leaderboardsPage.expectLoaded();

    const steamid = await leaderboardsPage.openFirstPlayer();

    await expect(page).toHaveURL(new RegExp(`/players/${steamid}`));
    await playerPage.expectLoaded();
  });
});
