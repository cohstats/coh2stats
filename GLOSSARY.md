# coh2stats

Statistics, leaderboards and match history for Company of Heroes 2 players.

## Language

**Faction**:
One of the five playable armies (Soviet, Wehrmacht, Oberkommando West, US Forces, British Forces); each belongs to a **Side**.
_Avoid_: Race (legacy name still used in URLs and API parameters, e.g. `/commanders/[race]`)

**Side**:
One of the two opposing alliances, Axis or Allies, grouping the **Factions**.
_Avoid_: Team (overloaded with **Arranged team**)

**Leaderboard type**:
The game mode a leaderboard ranks, either a **Random team** mode or an **Arranged team** mode.
_Avoid_: Mode, ladder type

**Random team**:
A **Leaderboard type** (`1v1`, `2v2`, `3v3`, `4v4`) where players queue alone and are ranked per **Faction**.

**Arranged team**:
A **Leaderboard type** (`team2`, `team3`, `team4`) where a premade group queues together and is ranked per **Side**.
_Avoid_: AT, premade
