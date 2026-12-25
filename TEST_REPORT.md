
> deaw-school-fighter@0.9.7 test
> node --test tests/*.test.js

✔ 180 degree arc includes both perpendicular directions but excludes rear (1.46261ms)
✔ inventory purchase/equip/unequip and quick slot (3.289429ms)
✔ combat revive priority and heal consumption (17.629832ms)
✔ Archer projectile hits one target and Guardian blast can hit multiple (5.125931ms)
✔ stand strike, energy and cooldown (1.297382ms)
✔ one submit button and four decorative canvases (2.235223ms)
✔ separate name-only profiles preserve old guest and character slots (9.124167ms)
✔ optional password works on first visit, protects old save and keeps progress (138.236358ms)
✔ three independently sorted leaderboards omit unplayed entries (1.175719ms)
✔ cast math at release (10.51205ms)
✔ cast science at release (2.309304ms)
✔ cast thai at release (2.095051ms)
✔ cast social at release (2.630156ms)
✔ cast pe at release (4.015992ms)
✔ cast art at release (1.088488ms)
✔ cast career at release (0.7712ms)
✔ cast language at release (0.765492ms)
✔ cast computer at release (0.935848ms)
✔ purple boss s1 (1.064031ms)
✔ purple boss s6 (0.793002ms)
✔ old config and profiles receive ninth selectable teacher (2.642064ms)
✔ different ground, hurt and jump cells for all jobs (0.545791ms)
✔ guest has no lab or administrator rights (2.556787ms)
✔ all eight input directions map to matching screen directions (0.598721ms)
✔ clothing changes stats, can be removed and stays in inventory (2.378438ms)
✔ stride at a blocked edge settles and stays finite (8.785737ms)
✔ stage advances up and right (0.363727ms)
✔ appearance persists by slot and into combat (1.621179ms)
✔ render all six stages without throwing (2572.179304ms)
✔ Guardian painted pose transitions (58.524816ms)
✔ Fighter painted pose transitions (44.433477ms)
✔ Archer painted pose transitions (58.359402ms)
✔ Tank painted pose transitions (56.688247ms)
✔ each teacher card has distinct visible art (252.122964ms)
✔ walk all students ignore legacy dyes (330.010513ms)
✔ run all students ignore legacy dyes (306.433156ms)
✔ skin palette cannot recolor other materials on all sheets (363.127373ms)
✔ 3 slots, repeat class, shared wallet, individual progression and equipment (5.595448ms)
✔ distinct gear, +10 cap, no destruction and price floors (3.583902ms)
✔ elements and night (3.482158ms)
✔ 8 directions and continuous run (14.287004ms)
✔ charging delays hit until release (2.794874ms)
✔ rally window, independent cooldown and expiry (3.96793ms)
✔ only last ally down ends match (2.53966ms)
✔ boss guaranteed equipment and one pickup per drop (1.205033ms)
✔ pvp zero sum, no demon, no team skill (1.177511ms)
✔ market feature gate, escrow, single purchase, upgrade kept (0.95721ms)
✔ random generator and config locks (1.150782ms)
✔ 6 stages all waves reachable; test route and boss completion (3.550762ms)
✔ admin config validation (1.399996ms)
✔ original school uniform and face in every pose 0 (239.632215ms)
✔ original school uniform and face in every pose 1 (226.831372ms)
✔ original school uniform and face in every pose 2 (219.312042ms)
✔ original school uniform and face in every pose 3 (213.165597ms)
✔ wardrobe removes tint controls, keeps equipment and action controls (1.373865ms)
✔ original clothing still gives equipment stats (1.309277ms)
ℹ tests 56
ℹ suites 0
ℹ pass 56
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3267.276124

## 0.9.8 — Sprite Sheets and combat bindings
- 66/66 Node tests passed (no skips): previous 56 tests plus row/full sequence, target filtering, player/monster, PvP, projectile hit, element mapping, status/heal, disabled rules/validation and actual Canvas rendering of both supplied sheets.
- Standalone HTML dependency graph links successfully (15 modules).
- Browser UI test could not run: local Chromium executable was incomplete. Online multiplayer, live dashboard save and mobile UI require manual acceptance testing.
