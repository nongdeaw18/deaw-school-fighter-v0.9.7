import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, clone, freshProfile, profileAction } from "../js/data.js";
import { newMatch, step, facingHit, settleProfile } from "../js/engine.js";
test("180 degree arc includes both perpendicular directions but excludes rear", () => {
  let a = { x: 0, y: 0, fx: 1, fy: 0 };
  for (const [x, y] of [
    [0, 50],
    [0, -50],
    [40, 0],
    [30, 30],
    [30, -30],
  ])
    assert(facingHit(a, { x, y }, 80));
  assert(!facingHit(a, { x: -1, y: 0 }, 80));
  assert(!facingHit(a, { x: 100, y: 0 }, 80));
});
test("inventory purchase/equip/unequip and quick slot", () => {
  let p = freshProfile("tester"),
    cfg = clone(DEFAULTS);
  p.tier = 2;
  p.exp=4050;
  profileAction(p, cfg, { type: "buy", id: "sf-fighter-ruler" });
  assert.equal(p.coins, 650);
  profileAction(p, cfg, { type: "equip", id: "sf-fighter-ruler" });
  assert.equal(p.equipped.weapon, "sf-fighter-ruler");
  assert.throws(() => profileAction(p, cfg, { type: "sell", id: "sf-fighter-ruler" }));
  profileAction(p, cfg, { type: "unequip", slot: "weapon" });
  profileAction(p, cfg, { type: "sell", id: "sf-fighter-ruler" });
  assert.equal(p.inventory["sf-fighter-ruler"], 0);
  assert.throws(() => profileAction(p, cfg, { type: "enhance", id: "sf-fighter-ruler" }));
});
test("combat revive priority and heal consumption", () => {
  let cfg = clone(DEFAULTS),
    p = freshProfile("player"),
    q = freshProfile("mate"),
    m = newMatch(cfg, "s1", "wave", [p, q]);
  m.transition = 0;
  let [a, b] = m.players;
  b.x = a.x + 10;
  b.y = a.y;
  b.down = true;
  b.hp = 0;
  for (let i = 0; i < 50; i++) step(m, 0.1, { player: { attack: true } });
  assert.equal(b.down, false);
  assert(b.hp > 0);
  a.hp = 30;
  step(m, 0.05, { player: { quick: 0 } });
  assert(a.hp > 30);
  assert.equal(m.rewards.player.used.juice, 1);
  assert.equal(settleProfile(p, m).inventory.juice, 4);
});
test("Archer projectile hits one target and Guardian blast can hit multiple", () => {
  let cfg = clone(DEFAULTS);
  for (const style of ["ranged", "magic"]) {
    let p = freshProfile("p");
    p.cls = style === "ranged" ? "archer" : "guardian";
    p.equipped.weapon = style === "ranged" ? "baseball" : "study";
    let m = newMatch(cfg, "s1", "wave", [p]);
    m.transition = 0;
    m.enemies = m.enemies.slice(0, 2);
    let a = m.players[0];
    a.x = 400;
    a.y = 400;
    for (const b of m.enemies) {
      b.x = 500;
      b.y = 400;
      b.speed = 0;
      b.cd = 100;
      b.hp = 400;
      b.maxHp = 400;
    }
    step(m, 0.05, { p: { attack: true } });
    for (let i = 0; i < 16; i++) step(m, 0.05, {});
    let hits = m.enemies.filter((x) => x.hp < 400).length;
    assert.equal(hits, style === "ranged" ? 1 : 2);
  }
});
test("stand strike, energy and cooldown", () => {
  let p = freshProfile("p");
  p.stand = "pe";
  let m = newMatch(clone(DEFAULTS), "s1", "wave", [p]);
  m.transition = 0;
  step(m, 0.05, { p: { stand: true } });
  assert(m.players[0].standTime > 0);
  assert.equal(m.players[0].energy, 0);
  assert(m.players[0].scd > 0);
});
