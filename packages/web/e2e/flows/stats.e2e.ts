import { test } from "../fixtures";
import { previousMonthTimestamp } from "../test-data";

test.describe("stats", () => {
  test("change the frequency and the charts render", async ({ statsPage }) => {
    await statsPage.goto({ frequency: "month", timeStamp: previousMonthTimestamp() });
    await statsPage.expectLoaded();

    await statsPage.selectFrequency("week");
    await statsPage.expectLoaded();

    await statsPage.selectFrequency("daily");
    await statsPage.expectLoaded();
  });
});
