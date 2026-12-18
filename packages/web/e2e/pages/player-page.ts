import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** Player card tabs, keyed by the `view` URL parameter value. */
const playerTabs = {
  stats: "Standings",
  recentMatches: "Recent Matches",
  matches: "Matches",
} as const;
export type PlayerTab = keyof typeof playerTabs;

export class PlayerPage extends BasePage {
  readonly header: Locator;
  readonly tabs: Locator;
  /** The content of the currently selected tab. */
  readonly activeTabPanel: Locator;

  constructor(page: Page) {
    super(page);
    this.header = page.getByTestId("player-card-header");
    this.tabs = page.getByTestId("player-card-tabs");
    this.activeTabPanel = this.tabs.getByRole("tabpanel");
  }

  async goto(steamid: string, params: { view?: PlayerTab } = {}) {
    await this.page.goto(`/players/${steamid}${params.view ? `?view=${params.view}` : ""}`);
  }

  async openTab(tab: PlayerTab) {
    const tabButton = this.tabs.getByRole("tab", { name: playerTabs[tab], exact: true });
    await (await this.whenHydrated(tabButton)).click();
    await expect(this.page).toHaveURL(new RegExp(`[?&]view=${tab}(&|$)`));
  }

  /** Data rows of the table(s) in the selected tab. */
  get tabRows(): Locator {
    return this.dataRows(this.activeTabPanel);
  }

  async expectTabRows() {
    await this.expectTableRows(this.activeTabPanel);
  }

  /** Expands the first match row in the selected tab and returns its "full details page" link. */
  async expandFirstMatch(): Promise<Locator> {
    await this.expectTabRows();
    const expandButton = this.tabRows.first().getByRole("button", { name: "Expand row" });
    await (await this.whenHydrated(expandButton)).click();
    const link = this.activeTabPanel.getByTestId("expanded-match-details-link").first();
    await expect(link).toBeVisible();
    return link;
  }

  async expectLoaded() {
    await expect(this.header).toBeVisible();
    await expect(this.tabs.getByRole("tab").first()).toBeVisible();
    await this.expectTabRows();
  }
}
