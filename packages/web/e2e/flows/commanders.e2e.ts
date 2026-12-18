import { test } from "../fixtures";
import type { CommanderFaction } from "../pages/commanders-page";

const factions: CommanderFaction[] = ["wermacht", "wgerman", "soviet", "usf", "british"];

test.describe("commanders", () => {
  for (const faction of factions) {
    test(`pick ${faction} and open one of its commanders`, async ({
      commandersPage,
      commandersFactionPage,
      commanderDetailsPage,
    }) => {
      await commandersPage.goto();
      await commandersPage.expectLoaded();

      await commandersPage.factionLink(faction).click();
      await commandersFactionPage.expectLoaded();

      await commandersFactionPage.openFirstCommander();
      await commanderDetailsPage.expectLoaded();
    });
  }
});
