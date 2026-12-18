import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Shared helpers for page objects.
 *
 * Locator rules: `getByTestId` first, then `getByRole` scoped inside a test-id container.
 * No CSS class selectors and no text matching on live data.
 */
export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** The single "this page has loaded" check, shared by the smoke suite and the flows. */
  abstract expectLoaded(): Promise<void>;

  /**
   * Table body rows that hold data inside `scope`. Header rows have no `cell`s and the antd
   * "No data" placeholder / expanded rows have a single cell, so require at least two cells.
   */
  protected dataRows(scope: Locator): Locator {
    return scope.getByRole("row").filter({ has: this.page.getByRole("cell").nth(1) });
  }

  /** Waits until no antd loading spinner inside `scope` is busy and at least one data row shows. */
  protected async expectTableRows(scope: Locator): Promise<void> {
    await expect(scope).toBeVisible();
    await expect(scope.locator('[aria-busy="true"]')).toHaveCount(0);
    await expect(this.dataRows(scope).first()).toBeVisible();
  }

  /** Charts (nivo SVGs, `role="img"`) rendered inside the given chart cards. */
  protected async expectChartsRendered(cards: Locator): Promise<void> {
    await expect(cards.first()).toBeVisible();
    await expect(cards.first().getByRole("img").first()).toBeVisible();
  }

  /**
   * Picks a value in an antd Select. The options carry `data-testid` + `data-value` (the same
   * value the URL uses) because antd renders the dropdown in a portal outside the select.
   */
  protected async selectOption(select: Locator, optionTestId: string, value: string) {
    await select.click();
    const option = this.page
      .getByTestId(optionTestId)
      .and(this.page.locator(`[data-value="${value}"]`));
    await option.click();
  }
}
