import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** A mostly static content page: a test-id container with at least one heading. */
export abstract class StaticContentPage extends BasePage {
  readonly content: Locator;
  private readonly path: string;

  constructor(page: Page, testId: string, path: string) {
    super(page);
    this.content = page.getByTestId(testId);
    this.path = path;
  }

  async goto() {
    await this.page.goto(this.path);
  }

  async expectLoaded() {
    await expect(this.content).toBeVisible();
    await expect(this.content.getByRole("heading").first()).toBeVisible();
  }
}
