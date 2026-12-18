import { test } from "../fixtures";
import { previousMonthTimestamp } from "../test-data";

test.describe("map stats", () => {
  test("change the Leaderboard type and the map and the charts render", async ({
    mapStatsPage,
  }) => {
    await mapStatsPage.goto({ timeStamp: previousMonthTimestamp(), type: "4v4" });
    await mapStatsPage.expectLoaded();

    await mapStatsPage.selectLeaderboardType("2v2");
    await mapStatsPage.expectLoaded();

    await mapStatsPage.selectAnotherMap();
    await mapStatsPage.expectLoaded();
  });
});
