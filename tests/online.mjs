import WebSocket from "ws";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:8080";
async function api(path, body, token) {
  const r = await fetch("http://127.0.0.1:8081/api/" + path, {
    method: "POST",
    headers: {
      origin,
      authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const x = await r.json();
  if (!r.ok) throw Error(x.error);
  return x;
}
const n = Date.now().toString(36);
const [a, b] = await Promise.all(
  ["alice", "bob"].map((x) =>
    api("register", { username: x + n, password: crypto.randomUUID() }),
  ),
);
const { id } = await api(
  "rooms/create",
  { stage: "s1", mode: "pvp", capacity: 2 },
  a.token,
);
await api("rooms/join", { id }, b.token);
for (const p of [a, b]) await api("rooms/ready", { id }, p.token);
await api("rooms/start", { id }, a.token);
const results = await Promise.all(
  [a, b].map(
    (p, i) =>
      new Promise((resolve, reject) => {
        let timer = setTimeout(() => {
          s.close();
          reject(Error("timeout"));
        }, 25000);
        const s = new WebSocket("ws://127.0.0.1:8081/play", { origin });
        s.on("open", () =>
          s.send(JSON.stringify({ type: "join", room: id, token: p.token })),
        );
        s.on("message", (d) => {
          let r = JSON.parse(d);
          if (r.type === "error") reject(Error(r.error));
          if (r.type === "result") {
            clearTimeout(timer);
            resolve(r.profile.coins);
            s.close();
          }
          if (r.type === "state" && !i) {
            let [x, y] = r.match.players;
            s.send(
              JSON.stringify({
                type: "input",
                input: { dx: y.x - x.x > 65 ? 1 : 0, tap: true },
              }),
            );
          }
        });
      }),
  ),
);
assert.deepEqual(results, [1600, 1400]);
console.log("PASS PvP actual websocket settlement", results);
