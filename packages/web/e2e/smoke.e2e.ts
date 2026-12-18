import { test, type PageObjects } from "./fixtures";
import type { BasePage } from "./pages/base-page";
import { knownPlayer, previousMonthTimestamp } from "./test-data";

/**
 * Smoke suite: every top-level route loads without errors (see the error guard in fixtures)
 * and shows its key content. Adding a page means adding one row.
 */
type SmokeRoute = {
  route: string;
  /** Navigates to the page and returns the page object whose `expectLoaded()` is checked. */
  open: (pages: PageObjects) => Promise<BasePage>;
};

const routes: SmokeRoute[] = [
  {
    route: "/",
    open: async ({ homePage }) => {
      await homePage.goto();
      return homePage;
    },
  },
  {
    route: "/leaderboards",
    open: async ({ leaderboardsPage }) => {
      await leaderboardsPage.goto();
      return leaderboardsPage;
    },
  },
  {
    route: "/players",
    open: async ({ playersPage }) => {
      await playersPage.goto();
      return playersPage;
    },
  },
  {
    route: "/players/[steamid]",
    open: async ({ playerPage }) => {
      await playerPage.goto(knownPlayer.steamid);
      return playerPage;
    },
  },
  {
    // Match IDs expire after 30 days, so reach a match by following a link.
    route: "/matches/[matchID] (via /recent-matches)",
    open: async ({ recentMatchesPage, matchPage }) => {
      await recentMatchesPage.goto();
      await matchPage.followLink(await recentMatchesPage.expandFirstMatch());
      return matchPage;
    },
  },
  {
    // The previous month is always complete; the current month has no stats until the first
    // daily run (~2 AM UTC on the 1st).
    route: "/stats",
    open: async ({ statsPage }) => {
      await statsPage.goto({ frequency: "month", timeStamp: previousMonthTimestamp() });
      return statsPage;
    },
  },
  {
    route: "/stats (general)",
    open: async ({ statsPage }) => {
      await statsPage.goto({
        frequency: "month",
        timeStamp: previousMonthTimestamp(),
        type: "general",
      });
      return statsPage;
    },
  },
  {
    route: "/stats/leaderboards",
    open: async ({ statsLeaderboardsPage }) => {
      await statsLeaderboardsPage.goto();
      return statsLeaderboardsPage;
    },
  },
  {
    route: "/map-stats",
    open: async ({ mapStatsPage }) => {
      await mapStatsPage.goto({ timeStamp: previousMonthTimestamp() });
      return mapStatsPage;
    },
  },
  {
    route: "/live-matches",
    open: async ({ liveMatchesPage }) => {
      await liveMatchesPage.goto();
      return liveMatchesPage;
    },
  },
  {
    route: "/recent-matches",
    open: async ({ recentMatchesPage }) => {
      await recentMatchesPage.goto();
      return recentMatchesPage;
    },
  },
  {
    route: "/commanders",
    open: async ({ commandersPage }) => {
      await commandersPage.goto();
      return commandersPage;
    },
  },
  {
    route: "/commanders/[race]",
    open: async ({ commandersFactionPage }) => {
      await commandersFactionPage.goto("soviet");
      return commandersFactionPage;
    },
  },
  {
    route: "/bulletins",
    open: async ({ bulletinsPage }) => {
      await bulletinsPage.goto();
      return bulletinsPage;
    },
  },
  {
    route: "/search",
    open: async ({ searchPage }) => {
      await searchPage.goto();
      return searchPage;
    },
  },
  {
    route: "/about",
    open: async ({ aboutPage }) => {
      await aboutPage.goto();
      return aboutPage;
    },
  },
  {
    route: "/desktop-app",
    open: async ({ desktopAppPage }) => {
      await desktopAppPage.goto();
      return desktopAppPage;
    },
  },
  {
    route: "/other/open-data",
    open: async ({ openDataPage }) => {
      await openDataPage.goto();
      return openDataPage;
    },
  },
  {
    route: "/userProfile",
    open: async ({ userProfilePage }) => {
      await userProfilePage.goto();
      return userProfilePage;
    },
  },
];

test.describe("smoke", () => {
  for (const { route, open } of routes) {
    test(`${route} loads`, async ({ pages }) => {
      const pageObject = await open(pages);
      await pageObject.expectLoaded();
    });
  }
});
