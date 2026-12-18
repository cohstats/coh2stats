import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "./base-page";

/** /userProfile: profile links form, enabled once its Firestore data has loaded. */
export class UserProfilePage extends BasePage {
  readonly form: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId("user-profile-form");
    this.submitButton = this.form.getByRole("button");
  }

  async goto() {
    await this.page.goto("/userProfile");
  }

  async expectLoaded() {
    await expect(this.form).toBeVisible();
    await expect(this.submitButton).toBeEnabled();
  }
}
