import { test as base, expect, type ConsoleMessage, type Page } from "@playwright/test";
import { HomePage } from "./pages/home-page";
import { LeaderboardsPage } from "./pages/leaderboards-page";
import { PlayerPage } from "./pages/player-page";
import { MatchPage } from "./pages/match-page";
import { StatsPage } from "./pages/stats-page";
import { StatsLeaderboardsPage } from "./pages/stats-leaderboards-page";
import { MapStatsPage } from "./pages/map-stats-page";
import { LiveMatchesPage } from "./pages/live-matches-page";
import { RecentMatchesPage } from "./pages/recent-matches-page";
import { CommandersPage } from "./pages/commanders-page";
import { CommandersFactionPage } from "./pages/commanders-faction-page";
import { BulletinsPage } from "./pages/bulletins-page";
import { SearchPage } from "./pages/search-page";
import { PlayersPage } from "./pages/players-page";
import { AboutPage } from "./pages/about-page";
import { DesktopAppPage } from "./pages/desktop-app-page";
import { OpenDataPage } from "./pages/open-data-page";
import { UserProfilePage } from "./pages/user-profile-page";
import { CommanderDetailsPage } from "./pages/commander-details-page";
import { NotFoundPage } from "./pages/not-found-page";
import { MainHeader } from "./pages/main-header";

/**
 * `console.error` messages that are known, benign noise (analytics / third-party scripts).
 * Keep this list short: add an entry only for noise that was actually observed, with a comment
 * explaining why it is safe to ignore. Everything else fails the test.
 */
export const consoleErrorAllowlist: ReadonlyArray<{ pattern: RegExp; reason: string }> = [];

const isAllowedConsoleError = (message: ConsoleMessage) => {
  const text = message.text();
  return consoleErrorAllowlist.some(({ pattern }) => pattern.test(text));
};

const pageObjectFactories = {
  homePage: HomePage,
  leaderboardsPage: LeaderboardsPage,
  playerPage: PlayerPage,
  matchPage: MatchPage,
  statsPage: StatsPage,
  statsLeaderboardsPage: StatsLeaderboardsPage,
  mapStatsPage: MapStatsPage,
  liveMatchesPage: LiveMatchesPage,
  recentMatchesPage: RecentMatchesPage,
  commandersPage: CommandersPage,
  commandersFactionPage: CommandersFactionPage,
  bulletinsPage: BulletinsPage,
  searchPage: SearchPage,
  playersPage: PlayersPage,
  aboutPage: AboutPage,
  desktopAppPage: DesktopAppPage,
  openDataPage: OpenDataPage,
  userProfilePage: UserProfilePage,
  commanderDetailsPage: CommanderDetailsPage,
  notFoundPage: NotFoundPage,
  mainHeader: MainHeader,
};

export type PageObjects = {
  [K in keyof typeof pageObjectFactories]: InstanceType<(typeof pageObjectFactories)[K]>;
};

const createPageObjects = (page: Page): PageObjects => {
  const entries = Object.entries(pageObjectFactories).map(([name, PageObject]) => [
    name,
    new PageObject(page),
  ]);
  return Object.fromEntries(entries) as PageObjects;
};

type Options = {
  /**
   * Opt-in for tests that check the not-found page on purpose. The error guard then accepts a
   * 404 document response, the browser's matching "Failed to load resource" console error and a
   * visible not-found page. Everything else is still guarded. Use with
   * `test.use({ expectNotFound: true })`, scoped to the describe block that needs it.
   */
  expectNotFound: boolean;
};

type Fixtures = PageObjects & {
  /** All page objects at once, for table-driven specs such as the smoke suite. */
  pages: PageObjects;
  /** Automatic fixture: fails the test when the page shows signs of being broken. */
  errorGuard: void;
};

export const test = base.extend<Fixtures & Options>({
  expectNotFound: [false, { option: true }],

  errorGuard: [
    async ({ page, baseURL, expectNotFound }, use) => {
      const problems: string[] = [];
      /** URLs of 404 documents that were accepted because the test expects a not-found page. */
      const expectedNotFoundUrls = new Set<string>();

      page.on("pageerror", (error) => {
        problems.push(`Uncaught page error: ${error.message}`);
      });

      const isExpectedNotFoundConsoleError = (message: ConsoleMessage) =>
        expectedNotFoundUrls.has(message.location().url) && /status of 404/.test(message.text());

      page.on("console", (message) => {
        if (
          message.type() === "error" &&
          !isAllowedConsoleError(message) &&
          !isExpectedNotFoundConsoleError(message)
        ) {
          const { url, lineNumber } = message.location();
          problems.push(`console.error: ${message.text()} (at ${url}:${lineNumber})`);
        }
      });

      page.on("response", (response) => {
        const request = response.request();
        if (
          request.resourceType() === "document" &&
          request.frame() === page.mainFrame() &&
          (!baseURL || response.url().startsWith(baseURL)) &&
          response.status() >= 400
        ) {
          if (expectNotFound && response.status() === 404) {
            expectedNotFoundUrls.add(response.url());
          } else {
            problems.push(`Document response ${response.status()} for ${response.url()}`);
          }
        }
      });

      await use();

      if (!page.isClosed()) {
        if (await page.getByTestId("error-boundary").isVisible()) {
          problems.push(`Error boundary is visible on ${page.url()}`);
        }
        if (!expectNotFound && (await page.getByTestId("not-found-page").isVisible())) {
          problems.push(`Not-found page is visible on ${page.url()}`);
        }
      }

      expect(problems, "the page reported errors while the test ran").toEqual([]);
    },
    { auto: true },
  ],

  pages: async ({ page }, use) => use(createPageObjects(page)),
  homePage: async ({ pages }, use) => use(pages.homePage),
  leaderboardsPage: async ({ pages }, use) => use(pages.leaderboardsPage),
  playerPage: async ({ pages }, use) => use(pages.playerPage),
  matchPage: async ({ pages }, use) => use(pages.matchPage),
  statsPage: async ({ pages }, use) => use(pages.statsPage),
  statsLeaderboardsPage: async ({ pages }, use) => use(pages.statsLeaderboardsPage),
  mapStatsPage: async ({ pages }, use) => use(pages.mapStatsPage),
  liveMatchesPage: async ({ pages }, use) => use(pages.liveMatchesPage),
  recentMatchesPage: async ({ pages }, use) => use(pages.recentMatchesPage),
  commandersPage: async ({ pages }, use) => use(pages.commandersPage),
  commandersFactionPage: async ({ pages }, use) => use(pages.commandersFactionPage),
  bulletinsPage: async ({ pages }, use) => use(pages.bulletinsPage),
  searchPage: async ({ pages }, use) => use(pages.searchPage),
  playersPage: async ({ pages }, use) => use(pages.playersPage),
  aboutPage: async ({ pages }, use) => use(pages.aboutPage),
  desktopAppPage: async ({ pages }, use) => use(pages.desktopAppPage),
  openDataPage: async ({ pages }, use) => use(pages.openDataPage),
  userProfilePage: async ({ pages }, use) => use(pages.userProfilePage),
  commanderDetailsPage: async ({ pages }, use) => use(pages.commanderDetailsPage),
  notFoundPage: async ({ pages }, use) => use(pages.notFoundPage),
  mainHeader: async ({ pages }, use) => use(pages.mainHeader),
});

export { expect };
