import { test, expect } from "../fixtures";

test.describe("not found", () => {
  // This test visits a missing route on purpose; see `expectNotFound` in fixtures.
  test.use({ expectNotFound: true });

  test("an unknown route shows the not-found page with a 404 status", async ({
    page,
    notFoundPage,
    homePage,
  }) => {
    const response = await notFoundPage.goto("/this-page-does-not-exist");

    expect(response?.status()).toBe(404);
    await notFoundPage.expectLoaded();

    await notFoundPage.backHomeLink.click();
    await expect(page).toHaveURL(/\/$/);
    await homePage.expectLoaded();
  });
});
