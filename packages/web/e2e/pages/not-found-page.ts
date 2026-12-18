import { expect, type Locator, type Page, type Response } from "@playwright/test";
import { BasePage } from "./base-page";

/** The app-wide 404 page, shown for any route that does not exist. */
export class NotFoundPage extends BasePage {
  readonly content: Locator;
  readonly backHomeLink: Locator;

  constructor(page: Page) {
    super(page);
    this.content = page.getByTestId("not-found-page");
    this.backHomeLink = this.content.getByRole("link");
  }

  /** Returns the document response so specs can check its status. */
  async goto(path: string): Promise<Response | null> {
    return this.page.goto(path);
  }

  async expectLoaded() {
    await expect(this.content).toBeVisible();
    await expect(this.backHomeLink).toBeVisible();
  }
}
