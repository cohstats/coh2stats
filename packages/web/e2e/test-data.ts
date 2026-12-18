/**
 * Shared e2e test data. Keep live-data assumptions here so they are easy to update.
 *
 * Tests assert structure (rows exist, charts render), never live values such as ranks or counts.
 */

/** A well-known, top-ranked player (Aljosa - [BOBER]), top 10 in several 1v1 leaderboards. */
export const knownPlayer = {
  steamid: "76561198058315456",
  /** Name used to find the player through search. Update if the player renames. */
  searchName: "Aljosa",
} as const;

/**
 * Unix timestamp (seconds) of the first day of the previous month, UTC, in the same format the
 * stats pages use for `timeStamp`. Stats for the current month only appear after the first daily
 * run (~2 AM UTC), so tests use the previous, complete month.
 */
export const previousMonthTimestamp = (now: Date = new Date()): number => {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1) / 1000;
};

/**
 * An Intel bulletin name fragment for the bulletins search. Bulletins are bundled static game data
 * (src/coh/data/cu2021/bulletinData.json), not live data; it matches only a few bulletins.
 */
export const bulletinSearch = {
  name: "Artillery Production",
} as const;
