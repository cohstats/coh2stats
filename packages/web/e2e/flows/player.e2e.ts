import { test, expect } from "../fixtures";
import { knownPlayer } from "../test-data";

test.describe("player journey", () => {
  test("search a player by name, open their profile and one of their matches", async ({
    page,
    searchPage,
    playerPage,
    matchPage,
  }) => {
    await searchPage.goto();
    await searchPage.expectLoaded();
    await searchPage.search(knownPlayer.searchName);

    const playerCard = searchPage.playerCard(knownPlayer.steamid);
    await expect(playerCard).toBeVisible();
    await playerCard.click();

    await expect(page).toHaveURL(new RegExp(`/players/${knownPlayer.steamid}`));
    await playerPage.expectLoaded();

    // Matches stored by COH2 Stats link to their own match detail page.
    await playerPage.openTab("matches");
    const matchLink = await playerPage.expandFirstMatch();
    await matchPage.followLink(matchLink);
    await matchPage.expectLoaded();
  });

  test("player profile shows recent matches", async ({ playerPage }) => {
    await playerPage.goto(knownPlayer.steamid);
    await playerPage.expectLoaded();

    await playerPage.openTab("recentMatches");
    await playerPage.expectTabRows();
  });
});
