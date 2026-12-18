import { test, expect, type PageObjects } from "../fixtures";
import type { BasePage } from "../pages/base-page";
import type { MainMenuLink } from "../pages/main-header";
import { knownPlayer } from "../test-data";

/**
 * Main menu links and the page each one should land on. Which entries collapse into the overflow
 * (☰) menu depends on viewport and fonts; `navigateTo` handles both cases.
 */
const menuLinks: Array<{
  link: MainMenuLink;
  path: RegExp;
  target: (pages: PageObjects) => BasePage;
}> = [
  { link: "Players", path: /\/players$/, target: (pages) => pages.playersPage },
  { link: "Leaderboards", path: /\/leaderboards/, target: (pages) => pages.leaderboardsPage },
  { link: "Live Games", path: /\/live-matches/, target: (pages) => pages.liveMatchesPage },
  { link: "Commanders", path: /\/commanders$/, target: (pages) => pages.commandersPage },
  { link: "Intel Bulletins", path: /\/bulletins/, target: (pages) => pages.bulletinsPage },
  { link: "Desktop App", path: /\/desktop-app$/, target: (pages) => pages.desktopAppPage },
];

test.describe("main header", () => {
  test("main menu links reach their pages", async ({ page, pages, aboutPage, mainHeader }) => {
    // Start on a light page that has no data of its own.
    await aboutPage.goto();
    await mainHeader.expectLoaded();

    for (const { link, path, target } of menuLinks) {
      await test.step(link, async () => {
        await mainHeader.navigateTo(link);
        await expect(page).toHaveURL(path);
        await target(pages).expectLoaded();
      });
    }
  });

  test("search a player from the header", async ({ homePage, mainHeader, searchPage }) => {
    await homePage.goto();
    await mainHeader.expectLoaded();

    await mainHeader.search(knownPlayer.searchName);

    await searchPage.expectLoaded();
    await expect(searchPage.playerCard(knownPlayer.steamid)).toBeVisible();
  });

  test("the theme toggle switches the theme and it persists after reload", async ({
    page,
    aboutPage,
    mainHeader,
  }) => {
    await aboutPage.goto();
    await mainHeader.expectLoaded();
    await mainHeader.expectTheme("light");

    await mainHeader.toggleTheme();
    await mainHeader.expectTheme("dark");

    await page.reload();
    await mainHeader.expectLoaded();
    await mainHeader.expectTheme("dark");

    await mainHeader.toggleTheme();
    await mainHeader.expectTheme("light");
  });
});
