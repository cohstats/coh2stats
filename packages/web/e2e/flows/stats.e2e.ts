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

  test("change the Leaderboard type and Faction and the charts render", async ({ statsPage }) => {
    await statsPage.goto({
      frequency: "month",
      timeStamp: previousMonthTimestamp(),
      type: "4v4",
      faction: "wermacht",
    });
    await statsPage.expectLoaded();

    await statsPage.selectLeaderboardType("1v1");
    await statsPage.expectLoaded();

    await statsPage.selectFaction("soviet");
    await statsPage.expectLoaded();
  });
});
