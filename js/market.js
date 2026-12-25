import { equipped, byId, give, normalize } from "./data.js";
export function exchange(root, user, a, c, playing, key) {
  const p = normalize(root.users[user]),
    list = (root.offers ??= {}),
    t = a.key ? list[a.key] : null;
  const check = (x) => {
    if (!x) throw Error("ไม่สามารถทำรายการนี้ได้");
  };
  function deliver(p, o) {
    normalize(p);
    const id = give(p, byId(c.items, o.id));
    p.gear[id] = o.g;
  }
  check(!playing.has(user));
  if (a.key) {
    check(t && Object.hasOwn(list, a.key));
    if (t.owner !== user) {
      check(
        c.flags[t.kind] &&
          (!t.to || t.to === user) &&
          p.coins >= t.amount &&
          !playing.has(t.owner),
      );
      p.coins -= t.amount;
      root.users[t.owner].coins += t.amount;
    }
    deliver(p, t);
    delete list[a.key];
  } else {
    const { kind, id, amount } = a,
      to = kind === "market" ? "" : a.to;
    check(
      ["market", "trade", "gift", "transfer"].includes(kind) && c.flags[kind],
    );
    if (kind !== "market")
      check(
        typeof to === "string" &&
          Object.hasOwn(root.users, to) &&
          to !== user &&
          !playing.has(to),
      );
    check(Number.isSafeInteger(amount) && amount > 0 && amount <= 10000000);
    if (kind === "transfer") {
      check(p.coins >= amount);
      p.coins -= amount;
      root.users[to].coins += amount;
    } else {
      check(
        typeof id === "string" &&
          Object.hasOwn(p.gear, id) &&
          !equipped(p, id) &&
          !p.gear[id].locked && !p.gear[id].bound &&
          byId(c.items, id)?.category !== "stand",
      );
      const o = { id, amount, to, owner: user, key, kind, g: p.gear[id] };
      delete p.gear[id];
      delete p.inventory[id];
      if (kind === "gift") deliver(root.users[to], o);
      else list[key] = o;
    }
  }
  (root.tradeLog ??= {})[key] = {
    user,
    kind: a.kind || "complete",
    offer: a.key || key,
    time: Date.now(),
    amount: a.amount || t?.amount || 0,
  };
  return root;
}
