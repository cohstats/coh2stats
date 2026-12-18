import { test, expect } from "../fixtures";
import { bulletinSearch } from "../test-data";

test.describe("bulletins", () => {
  test("searching by name narrows the table", async ({ bulletinsPage }) => {
    await bulletinsPage.goto();
    await bulletinsPage.expectLoaded();
    const allRows = await bulletinsPage.rows.count();

    await bulletinsPage.search(bulletinSearch.name);

    await expect(bulletinsPage.rows.first()).toBeVisible();
    await expect(async () => {
      const filteredRows = await bulletinsPage.rows.count();
      expect(filteredRows).toBeGreaterThan(0);
      expect(filteredRows).toBeLessThan(allRows);
    }).toPass();
    for (const row of await bulletinsPage.rows.all()) {
      await expect(row).toContainText(bulletinSearch.name, { ignoreCase: true });
    }
  });
});
