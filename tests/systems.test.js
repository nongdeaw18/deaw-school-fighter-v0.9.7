import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULTS,
  clone,
  freshProfile,
  profileAction,
  level,
  give,
  sellValue,
  byId,
  randomMonster,
  grant,
} from "../js/data.js";
import {
  newMatch,
  step,
  settleProfile,
  factor,
  reward,
  hazard,
} from "../js/engine.js";
import { exchange } from "../js/market.js";
const config = () => {
  const c = clone(DEFAULTS);
  c.events = [];
  c.flags.night = false;
  c.flags.weather = false;
  return c;
};
const game = (mode = "wave") => {
  let m = newMatch(config(), "s1", mode, [
    freshProfile("A"),
    freshProfile("B"),
  ]);
  m.transition = 0;
  m.options.freeze = true;
  return m;
};
test("3 slots, repeat class, shared wallet, individual progression and equipment", () => {
  let c = config(),
    p = freshProfile("A"),
    act = (a) => profileAction(p, c, a),
    add = () => act({ type: "create", look: "senior-boy" });
  add();
  grant(p, 4050);
  act({ type: "promote" });
  assert.equal(p.tier, 2);
  act({ type: "buy", id: "shoes" });
  act({ type: "equip", id: "shoes" });
  add();
  assert.equal(level(p), 1);
  assert.equal(p.coins, 1050);
  act({ type: "equip", id: "shoes" });
  add();
  assert.throws(add);
  act({ type: "switch", index: 0 });
  assert.equal(level(p), 10);
  assert(!p.equipped.shoes);
  assert.throws(() => act({ type: "promote" }));
  grant(p, 5000000);
  act({ type: "promote" });
  assert.equal(level(p), 99);
  assert.equal(p.tier, 3);
});
test("distinct gear, +10 cap, no destruction and price floors", () => {
  let p = freshProfile("A"),
    c = config();
  p.coins = 100000;
  let k = give(p, byId(c.items, "dog")),
    k2 = give(p, byId(c.items, "dog"));
  assert.notEqual(k, k2);
  assert.equal(sellValue(p, k, c), 350);
  const act = () => profileAction(p, c, { type: "enhance", id: k });
  for (let i = 0; i < 3; i++) act();
  assert.equal(sellValue(p, k, c), 700);
  c.settings.upgrade.fill(0);
  act();
  assert.equal(p.gear[k].level, 3);
  c.settings.upgrade.fill(100);
  for (let i = 3; i < 10; i++) act();
  assert.throws(act);
  assert.equal(p.gear[k2].level, 0);
  assert.throws(() =>
    profileAction(p, c, { type: "element", id: "science", element: "fire" }),
  );
  assert.throws(() =>
    profileAction(p, c, { type: "element", id: k, element: "light" }),
  );
});
test("elements and night", () => {
  const c = config();
  assert.equal(factor("earth", "water", c.settings), 1.3);
  assert.equal(factor("wind", "fire", c.settings), 0.7);
  c.flags.night = true;
  c.settings.time = "night";
  let m = newMatch(c, "s1", "wave", [freshProfile("A")]);
  assert(m.night);
  assert(m.enemies[0].hp > c.monsters[0].hp);
});
test("8 directions and continuous run", () => {
  for (let i = 0; i < 8; i++) {
    let m = game(),
      a = m.players[0],
      dx = Math.cos((i * Math.PI) / 4),
      dy = Math.sin((i * Math.PI) / 4);
    a.x = 500;
    a.y = 400;
    step(m, 0.04, { A: { dx, dy } });
    assert(Math.abs(a.fx - dx) < 0.001 && Math.abs(a.fy - dy) < 0.001);
    assert(Math.hypot(a.x - 500, a.y - 400) > 8);
  }
});
test("charging delays hit until release", () => {
  let m = game(),
    a = m.players[0],
    b = m.enemies[0];
  b.x = a.x + 77;
  b.y = a.y;
  b.hp = 200;
  for (let i = 0; i < 32; i++) step(m, 0.05, { A: { attack: true } });
  assert.equal(b.hp, 200);
  step(m, 0.05, {});
  assert(b.hp < 200); // Unarmed starting damage is intentionally lower.
});
test("rally window, independent cooldown and expiry", () => {
  let m = game();
  step(m, 0.05, { A: { rally: true } });
  for (let i = 0; i < 45; i++) step(m, 0.05);
  step(m, 0.05, { B: { rally: true } });
  assert(m.rally.ready > 170);
  assert.equal(m.players[0].scd, 0);
  m = game();
  step(m, 0.05, { A: { rally: true } });
  for (let i = 0; i < 65; i++) step(m, 0.05);
  assert(m.rally.ready < 15);
  assert.equal(m.wave, 1);
});
test("only last ally down ends match", () => {
  let m = game();
  m.players[0].down = true;
  step(m, 0.05);
  assert(!m.ended);
  m.players[1].down = true;
  step(m, 0.05);
  assert(m.ended);
});
test("boss guaranteed equipment and one pickup per drop", () => {
  let m = game(),
    a = m.players[0];
  m.cfg.settings.drop.final = [0, 0, 0, 100];
  reward(m, a, { ...m.enemies[0], boss: true, rank: "final", x: a.x, y: a.y });
  step(m, 0.05);
  assert.equal(m.rewards.A.gear[0].rarity, 3);
  assert.equal(m.rewards.B.gear, undefined);
  assert.equal(m.loot.length, 0);
});
test("pvp zero sum, no demon, no team skill", () => {
  let m = game("pvp");
  hazard(m, true);
  assert(!m.effects.length);
  step(m, 0.05, { A: { rally: true }, B: { rally: true } });
  assert(!m.rally.until);
  m.winner = "A";
  let [x, y] = m.players.map((a) => settleProfile(a.profile, m));
  assert.equal(x.coins, 1600);
  assert.equal(y.coins, 1400);
});
test("market feature gate, escrow, single purchase, upgrade kept", () => {
  let c = config(),
    p = freshProfile("A"),
    q = freshProfile("B"),
    root = { users: { A: p, B: q } },
    id = give(p, byId(c.items, "cat"));
  p.gear[id].level = 4;
  const sell = () =>
    exchange(
      root,
      "A",
      { kind: "market", amount: 500, id },
      c,
      new Set(),
      "offer",
    );
  assert.throws(sell);
  c.flags.market = true;
  sell();
  assert(!p.gear[id]);
  let buy = () =>
    exchange(root, "B", { key: "offer" }, c, new Set(), "receipt");
  buy();
  assert.throws(buy);
  assert.equal(q.gear.cat.level, 4);
  assert.equal(q.coins, 1000);
  assert.equal(p.coins, 2000);
});
test("random generator and config locks", () => {
  let m = config().monsters[0],
    x = randomMonster(m, ["color"]);
  assert.equal(x.color, m.color);
  assert.notEqual(m.id, x.id);
});
test("6 stages all waves reachable; test route and boss completion", () => {
  for (const s of DEFAULTS.stages) {
    let m = newMatch(config(), s.id, "wave", [freshProfile("A")]);
    for (let i = 1; i <= 5; i++) {
      assert.equal(m.wave, i);
      if (i === 3) assert(m.enemies.some((x) => x.rank === "mini"));
      if (i === 5) assert(m.enemies.some((x) => x.boss));
      m.transition = 0;
      m.players[0].x = m.stage.bounds.maxX;
      for (let a of m.enemies) a.down = true;
      step(m, 0.05);
    }
    assert.equal(m.winner, "team");
  }
});
import { validate } from "../js/validate.js";
test("admin config validation", () => {
  let c = config();
  validate(c);
  c.settings.drop.big = [0, 0, 99, 1];
  assert.throws(() => validate(c));
});
