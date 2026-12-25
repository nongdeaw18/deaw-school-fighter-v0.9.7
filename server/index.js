import { validate } from "../js/validate.js";
/**
 * Authoritative game service. Run behind HTTPS reverse proxy. Firebase credentials
 * must be provided to ADC, never committed. Static pages must set SERVER_URL.
 */
import http from "node:http";
import { randomBytes, randomUUID } from "node:crypto";
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";
import { WebSocketServer } from "ws";

import { wager } from "../js/engine.js";
import {
  normalize,
  level,
  give,
  equipped,
  updateArtConfig,DEFAULTS,
  clone,
  freshProfile,
  profileAction,
  byId,
  owned,
} from "../js/data.js";
import { newMatch, step, snapshot, settleProfile } from "../js/engine.js";
const {
  FIREBASE_DATABASE_URL,
  FIREBASE_STORAGE_BUCKET,
  FIREBASE_WEB_API_KEY,
  ALLOWED_ORIGIN,
  PORT = "8081",
} = process.env;
const local =
  process.env.DSF_SANDBOX === "1" ? await import("./sandbox.js") : null;
if (local && !ALLOWED_ORIGIN) throw Error("Set ALLOWED_ORIGIN");
if (
  !local &&
  (!FIREBASE_DATABASE_URL ||
    !FIREBASE_STORAGE_BUCKET ||
    !FIREBASE_WEB_API_KEY ||
    !ALLOWED_ORIGIN)
)
  throw Error(
    "Missing FIREBASE_DATABASE_URL, FIREBASE_STORAGE_BUCKET, FIREBASE_WEB_API_KEY or ALLOWED_ORIGIN",
  );
const app = local
    ? null
    : initializeApp({
        credential: applicationDefault(),
        databaseURL: FIREBASE_DATABASE_URL,
        storageBucket: FIREBASE_STORAGE_BUCKET,
      }),
  db = local?.db || getDatabase(app),
  auth = local?.auth || getAuth(app),
  bucket = local ? null : getStorage(app).bucket();
const rooms = new Map(),
  rates = new Map(),
  playing = new Set();
let config = {
  ...clone(DEFAULTS),
  ...((await db.ref("config").get()).val() || {}),
};
for (const k of [
  "classes",
  "looks",
  "stands",
  "items",
  "monsters",
  "bosses",
  "stages",
  "events",
  "audio",
  "spriteSheets",
  "spriteRules",
])
  if (!Array.isArray(config[k])) config[k] = clone(DEFAULTS[k]);
updateArtConfig(config);
config.flags = { ...DEFAULTS.flags, ...config.flags };
config.settings = { ...DEFAULTS.settings, ...config.settings };
const err = (message, status = 400) =>
  Object.assign(new Error(message), { status });
const usernameOk = (x) =>
  typeof x === "string" &&
  /^[\p{L}\p{M}\p{N}_-]{1,24}$/u.test(x) &&
  !["__proto__", "constructor", "prototype"].includes(x);
const activeUser = async (u) => {
  let s = await db.ref("users/" + u).get();
  if (!s.exists()) throw err("ไม่พบบัญชี", 404);
  return normalize(s.val());
};
const identity = async (token) => {
  if (local) return local.identity(token);
  if (!token) throw err("ต้องเข้าสู่ระบบ", 401);
  let jwt = await auth.verifyIdToken(token, true);
  let user = (await db.ref("uids/" + jwt.uid).get()).val();
  if (!usernameOk(user)) throw err("ไม่พบบัญชี", 401);
  return { username: user, uid: jwt.uid, admin: jwt.admin === true };
};
const bearer = (req) => req.headers.authorization?.replace(/^Bearer /, "");
const profileView = (p) => {
  let { uid, settledMatches, ...safe } = p;
  return normalize(safe);
};
const emailFor = (u) =>
  Buffer.from(u, "utf8").toString("hex") + "@deaw-school-fighter.invalid";
async function signIn(email, password) {
  let res = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" +
      encodeURIComponent(FIREBASE_WEB_API_KEY),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  let j = await res.json();
  if (!res.ok) throw err("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", 401);
  return j;
}
async function authApi(body, register) {
  if (local) return local.sign(body, register);
  let username = String(body.username || "")
      .trim()
      .toLowerCase(),
    password = String(body.password || "");
  if (!usernameOk(username) || password.length < 6 || password.length > 128)
    throw err("ชื่อหรือรหัสผ่านไม่ถูกต้อง");
  let email = emailFor(username);
  if (register) {
    if ((await db.ref("users/" + username).get()).exists())
      throw err("ชื่อผู้ใช้ซ้ำ", 409);
    let u;
    try {
      u = await auth.createUser({ email, password, displayName: username });
      await db
        .ref()
        .update({
          ["users/" + username]: { ...freshProfile(username), uid: u.uid },
          ["uids/" + u.uid]: username,
        });
    } catch (e) {
      if (u) await auth.deleteUser(u.uid).catch(() => {});
      throw err("สมัครไม่ได้หรือชื่อซ้ำ", 409);
    }
  }
  let j = await signIn(email, password),
    id = await identity(j.idToken);
  return {
    token: j.idToken,
    profile: profileView(await activeUser(username)),
    admin: id.admin,
  };
}
const price = (r) =>
  r.mode === "pvp" && config.flags.wager
    ? wager(
        config,
        [...r.members.values()].map((v) => v.level),
      )
    : 0;
const roomView = (r) => ({
  bet: price(r),
  id: r.id,
  mode: r.mode,
  stage: r.stage,
  host: r.host,
  capacity: r.capacity,
  balance: r.balance,
  stake: r.stake,
  status: r.status,
  members: [...r.members.values()].map((m) => ({
    username: m.username,
    avatar: m.avatar,
    ready: m.ready,
    stakeItem: m.stakeItem,
  })),
});
const getRoom = (id) => {
  if (typeof id !== "string" || !rooms.has(id)) throw err("ไม่พบห้อง", 404);
  return rooms.get(id);
};
function membership(r, u) {
  if (!r.members.has(u)) throw err("ไม่ได้อยู่ในห้อง", 403);
  return r.members.get(u);
}
async function publishRoom(r) {
  await db.ref("rooms/" + r.id).set(roomView(r));
}
const filterInput = (x) => ({
  dx: Math.max(-1, Math.min(1, Number(x?.dx) || 0)),
  dy: Math.max(-1, Math.min(1, Number(x?.dy) || 0)),
  attack: !!x?.attack,
  stand: !!x?.stand,
  jump: !!x?.jump,
  rally: !!x?.rally,
  tap: !!x?.tap,
  quick: x?.quick === 0 || x?.quick === 1 ? x.quick : undefined,
});
function limit(key, max = 80, period = 60000) {
  let t = Date.now(),
    r = rates.get(key);
  if (!r || t - r.t > period) r = { t, n: 0 };
  r.n++;
  rates.set(key, r);
  if (r.n > max) throw err("คำขอมากเกินไป", 429);
}
function validateConfig(c) {
  try {
    validate(c);
  } catch (e) {
    throw err(e.message);
  }
  for (const k of [
    "classes",
    "looks",
    "stands",
    "items",
    "monsters",
    "bosses",
    "stages",
    "events",
    "audio",
  ]) {
    if (!Array.isArray(c[k]) || c[k].length > 5000)
      throw err("ข้อมูล " + k + " ไม่ถูกต้อง");
    if (
      new Set(c[k].map((x) => x.id)).size !== c[k].length ||
      c[k].some((x) => typeof x.id !== "string" || x.id.length > 80 || !x.name)
    )
      throw err("ID/ชื่อไม่ถูกต้อง " + k);
  }
  if (
    !c.stages.some((x) => x.enabled !== false) ||
    !c.monsters.some((x) => x.enabled !== false)
  )
    throw err("ต้องมีด่านและมอนสเตอร์ที่เปิดใช้งาน");
  for (const i of c.items)
    if (!Number.isFinite(i.price) || i.price < 0 || i.price > 10000000)
      throw err("ราคาไม่ถูกต้อง");
  return c;
}
function json(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    Vary: "Origin",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(data));
}
async function body(req) {
  let chunks = [],
    size = 0;
  for await (const b of req) {
    size += b.length;
    if (size > 12 * 1024 * 1024) throw err("ไฟล์หรือข้อมูลใหญ่เกินไป", 413);
    chunks.push(b);
  }
  try {
    return size ? JSON.parse(Buffer.concat(chunks)) : {};
  } catch {
    throw err("JSON ไม่ถูกต้อง");
  }
}
async function upload(id, p) {
  let m =
    /^data:(image\/(?:png|jpeg|webp|gif)|audio\/(?:mpeg|ogg|wav|mp4));base64,([A-Za-z0-9+/=]+)$/.exec(
      p.data || "",
    );
  if (!m) throw err("ชนิดไฟล์ไม่รองรับ");
  if (p.purpose !== "avatar" && !id.admin) throw err("เฉพาะแอดมิน", 403);
  if (p.purpose === "avatar" && !m[1].startsWith("image/"))
    throw err("ต้องเป็นภาพ");
  let bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 8 * 1024 * 1024) throw err("ไฟล์ใหญ่เกินไป");
  const key =
      (p.purpose === "avatar" ? "avatars/" + id.uid : "assets") +
      "/" +
      randomUUID() +
      "." +
      m[1].split("/")[1].replace("jpeg", "jpg"),
    token = randomUUID();
  await bucket
    .file(key)
    .save(bytes, {
      resumable: false,
      metadata: {
        contentType: m[1],
        cacheControl: "public,max-age=3600",
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });
  return {
    url:
      "https://firebasestorage.googleapis.com/v0/b/" +
      encodeURIComponent(bucket.name) +
      "/o/" +
      encodeURIComponent(key) +
      "?alt=media&token=" +
      token,
  };
}
let server = http.createServer(async (req, res) => {
  try {
    if (req.headers.origin && req.headers.origin !== ALLOWED_ORIGIN)
      throw err("Origin ไม่ได้รับอนุญาต", 403);
    if (req.method === "OPTIONS") return json(res, 204, {});
    let path = new URL(req.url, "http://localhost").pathname.replace(
        /^\/api\//,
        "",
      ),
      isPost = req.method === "POST";
    limit(req.socket.remoteAddress || "ip", isPost ? 240 : 600);
    let p = isPost ? await body(req) : {};
    if (path === "health")
      return json(res, 200, { ok: true, rooms: rooms.size });
    if (path === "register" || path === "login" || path === "play") {
      limit("auth:" + req.socket.remoteAddress, 10);
      const name=String(p.username||"").trim().toLowerCase();
      if(!usernameOk(name))throw err("กรุณาตรวจชื่อผู้เล่น");
      const create=path==="register"||(path==="play"&&!(await db.ref("users/"+name).get()).exists());
      return json(res,200,await authApi({...p,username:name},create));
    }
    if (path === "config") return json(res, 200, config);
    if (path === "leaderboard") {
      let users = (await db.ref("users").get()).val() || {};
      return json(
        res,
        200,
        Object.values(users)
          .map(({ username, scores, avatar }) => ({ username, scores, avatar }))
          .slice(0, 2000),
      );
    }
    const id = await identity(bearer(req));
    limit("u:" + id.uid, 180);
    if (path === "me")
      return json(res, 200, profileView(await activeUser(id.username)));
    if (path === "password" && isPost) {
      if (
        typeof p.password !== "string" ||
        p.password.length < 6 ||
        p.password.length > 128
      )
        throw err("รหัสผ่านสั้นเกินไป");
      await auth.updateUser(id.uid, { password: p.password });
      return json(res, 200, { ok: true });
    }
    if (path === "exchange") throw err("รอเปิดใช้งาน",403);

    if (path === "profile/action" && isPost) {
      if (playing.has(id.username)) throw err("ระหว่างแข่งขันห้ามแก้ไอเทม", 409);
      if (local && p.values?.avatar) throw err("sandbox");
      if (
        p.type === "customize" &&
        p.values?.avatar &&
        !p.values.avatar.startsWith(
          "https://firebasestorage.googleapis.com/v0/b/" +
            encodeURIComponent(bucket.name) +
            "/o/" +
            encodeURIComponent("avatars/" + id.uid + "/"),
        )
      )
        throw err("รูปโปรไฟล์ต้องอัปโหลดผ่านระบบ");
      await activeUser(id.username);
      let failure;
      let tx = await db.ref("users/" + id.username).transaction((current) => {
        if (!current) return current;
        try {
          if (playing.has(id.username)) throw Error("กำลังแข่งขัน");
          return profileAction(current, config, p);
        } catch (e) {
          failure = e.message;
          return;
        }
      });
      if (!tx.committed || !tx.snapshot.exists())
        throw err(failure || "ไม่สามารถบันทึก");
      return json(res, 200, profileView(tx.snapshot.val()));
    }
    if (local && path === "upload")
      throw err("ใช้การอัปโหลดในโหมดออฟไลน์หรือ Firebase");
    if (path === "upload" && isPost) return json(res, 200, await upload(id, p));
    if (path.startsWith("admin/")) {
      if (!id.admin) throw err("เฉพาะผู้ดูแล", 403);
      if (path === "admin/config" && isPost) {
        validateConfig(p);
        await db
          .ref()
          .update({
            config: p,
            ["adminLog/" + randomUUID()]: {
              by: id.username,
              time: Date.now(),
              action: "configuration",
            },
            ["configHistory/" + randomUUID()]: config,
          });
        config = p;
        return json(res, 200, config);
      }
      if (path === "admin/users")
        return json(
          res,
          200,
          Object.values((await db.ref("users").get()).val() || {}).map(
            profileView,
          ),
        );
    }
    if (path === "rooms/create" && isPost) {
      const activeStages=config.stages.filter(s=>s.enabled!==false);
      p.stage=p.mode==='wave'?activeStages[0]?.id:activeStages[Math.floor(Math.random()*activeStages.length)]?.id;
      if (playing.has(id.username)) throw err("กำลังแข่งขัน");
      if (
        !config.flags[p.mode] ||
        !["wave", "coop", "pvp"].includes(p.mode) ||
        !p.stage || byId(config.stages,p.stage)?.enabled===false
      )
        throw err("โหมดหรือด่านไม่ถูกต้อง");
      let user = await activeUser(id.username),
        stake = config.flags.plunder && !!p.stake && p.mode === "pvp",
        stakeItem =
          stake && config.settings.pvpItemStake && p.stakeItem
            ? String(p.stakeItem)
            : "";
      if (stakeItem && (!owned(user, stakeItem) || user.gear[stakeItem]?.bound)) throw err("ไม่มีไอเทมเดิมพัน");
      let r = {
        id: randomBytes(3).toString("hex").toUpperCase(),
        host: id.username,
        mode: p.mode,
        stage: p.stage,
        capacity: Math.max(
          p.mode === "wave" ? 1 : 2,
          Math.min(
            p.mode === "wave" ? 4 : 8,
            Math.floor(Number(p.capacity) || 2),
          ),
        ),
        balance: !!p.balance,
        stake,
        created: Date.now(),
        status: "waiting",
        members: new Map([
          [
            id.username,
            {
              username: id.username,
              avatar: user.avatar || "",
              level: level(user),
              ready: false,
              stakeItem,
            },
          ],
        ]),
      };
      rooms.set(r.id, r);
      await publishRoom(r);
      return json(res, 200, roomView(r));
    }
    if (path === "rooms/join" && isPost) {
      let r = getRoom(p.id.toUpperCase());
      if (
        r.status !== "waiting" ||
        (r.members.size >= r.capacity && !r.members.has(id.username)) ||
        playing.has(id.username)
      )
        throw err("ห้องเต็มหรือเริ่มเกมแล้ว");
      let user = await activeUser(id.username);
      let stakeItem =
        r.stake && config.settings.pvpItemStake && p.stakeItem
          ? String(p.stakeItem)
          : "";
      if (stakeItem && (!owned(user, stakeItem) || user.gear[stakeItem]?.bound)) throw err("ไม่มีไอเทมเดิมพัน");
      if (r.status !== "waiting" || r.members.size >= r.capacity)
        throw err("ห้องเต็ม");
      for (let a of r.members.values()) a.ready = false;
      r.members.set(id.username, {
        username: id.username,
        avatar: user.avatar || "",
        level: level(user),
        ready: false,
        stakeItem,
      });
      await publishRoom(r);
      return json(res, 200, roomView(r));
    }
    if (path === "rooms/ready" && isPost) {
      let r = getRoom(p.id),
        m = membership(r, id.username);
      if (r.status !== "waiting") throw err("เริ่มเกมแล้ว");
      m.ready = !m.ready;
      await publishRoom(r);
      return json(res, 200, roomView(r));
    }
    if (path === "rooms/leave" && isPost) {
      let r = getRoom(p.id);
      membership(r, id.username);
      if (r.status !== "waiting") throw err("กำลังเล่น");
      r.members.delete(id.username);
      for (let a of r.members.values()) a.ready = false;
      if (!r.members.size) {
        rooms.delete(r.id);
        await db.ref("rooms/" + r.id).remove();
      } else {
        if (r.host === id.username) r.host = r.members.keys().next().value;
        await publishRoom(r);
      }
      return json(res, 200, { ok: true });
    }
    if (path === "rooms/start" && isPost) {
      let r = getRoom(p.id);
      if (r.host !== id.username || r.status !== "waiting")
        throw err("เฉพาะเจ้าของห้อง");
      if (
        r.members.size < (r.mode === "wave" ? 1 : 2) ||
        [...r.members.values()].some((m) => !m.ready || playing.has(m.username))
      )
        throw err("ผู้เล่นยังไม่พร้อม");
      r.status = "starting";
      for (let u of r.members.keys()) playing.add(u);
      try {
        let profiles = await Promise.all([...r.members.keys()].map(activeUser));
        for (const q of profiles) {
          if (
            q.coins < price(r) ||
            level(q) !== r.members.get(q.username).level
          )
            throw err("เงินไม่พอหรือเลเวลเปลี่ยน กรุณาเข้าห้องใหม่");
          let s = r.members.get(q.username).stakeItem;
          if (
            s &&
            (!owned(q, s) ||
              equipped(q, s) ||
              !q.gear[s] ||
              q.gear[s].locked || q.gear[s].bound ||
              byId(config.items, s)?.category !== "weapon")
          )
            throw err("ไอเทมเดิมพันไม่มีแล้ว");
        }
        if (!config.flags[r.mode] || (r.stake && !config.flags.plunder))
          throw err("โหมดถูกปิด");
        r.match = newMatch(clone(config), r.stage, r.mode, profiles, {
          balance: r.balance,
          stake: r.stake,
        });
        if(r.mode==="wave")r.match.transition=0;
        r.status = "playing";
        r.started = Date.now();
        r.sockets = new Map();
        r.inputs = {};
        r.matchId = randomUUID();
        await publishRoom(r);
      } catch (e) {
        r.status = "waiting";
        for (let u of r.members.keys()) playing.delete(u);
        throw e;
      }
      return json(res, 200, roomView(r));
    }
    if (path.startsWith("rooms/") && !isPost) {
      let r = getRoom(path.slice(6));
      membership(r, id.username);
      return json(res, 200, roomView(r));
    }
    throw err("ไม่พบ API", 404);
  } catch (e) {
    if (!e.status) console.error("API error", e.code || e.name);
    json(res, e.status || 500, {
      error: e.status ? e.message : "ระบบขัดข้อง กรุณาลองใหม่",
    });
  }
});
const wss = new WebSocketServer({
  server,
  path: "/play",
  maxPayload: 16384,
  verifyClient: ({ origin }) => origin === ALLOWED_ORIGIN,
});
const send = (s, msg) => {
  if (s.readyState === 1 && s.bufferedAmount < 1800000)
    s.send(JSON.stringify(msg));
};
wss.on("connection", (socket) => {
  let r,
    user,
    authenticating = false,
    received = 0,
    window = Date.now();
  const timeout = setTimeout(() => {
    if (!user) socket.close(1008);
  }, 10000);
  socket.on("message", async (buf) => {
    try {
      if (Date.now() - window > 1000) {
        window = Date.now();
        received = 0;
      }
      if (++received > 60) return socket.close(1008);
      let p = JSON.parse(buf);
      if (!user) {
        if (authenticating || p.type !== "join") return;
        authenticating = true;
        const id = await identity(p.token);
        r = getRoom(p.room);
        membership(r, id.username);
        if (r.status !== "playing") throw err("ห้องยังไม่เริ่ม");
        user = id.username;
        clearTimeout(timeout);
        r.sockets.get(user)?.close();
        r.sockets.set(user, socket);
        send(socket, { type: "state", match: snapshot(r.match) });
        return;
      }
      if (p.type === "input" && r.status === "playing") {
        let next = filterInput(p.input),
          last = r.inputs[user];
        next.tap ||= last?.tap;
        next.rally ||= last?.rally;
        next.quick ??= last?.quick;
        r.inputs[user] = { ...next, at: Date.now() };
      }
    } catch (e) {
      send(socket, {
        type: "error",
        error: e.status ? e.message : "เชื่อมต่อไม่ได้",
      });
      socket.close(1008);
    }
  });
  socket.on("close", () => {
    clearTimeout(timeout);
    if (user && r?.sockets?.get(user) === socket) {
      r.sockets.delete(user);
      delete r.inputs[user];
    }
  });
});
async function finish(r) {
  if (r.status !== "playing") return;
  r.status = "settling";
  const m = r.match;
  try {
    // Single root transaction prevents duplicate settlements and makes PvP transfer atomic.
    await db.ref().get();
    let tx = await db.ref().transaction((root) => {
      if (!root) return root;
      root.users ??= {};
      root.matchSettlements ??= {};
      if (root.matchSettlements[r.matchId]) return root;
      for (let u of r.members.keys()) {
        let p = root.users[u];
        if (!p) return;
        root.users[u] = settleProfile(p, m);
      }
      if (
        config.flags.plunder &&
        r.stake &&
        m.mode === "pvp" &&
        m.winner &&
        root.users[m.winner]
      ) {
        let win = root.users[m.winner],
          percent =
            Math.max(
              0,
              Math.min(100, Number(m.cfg.settings.pvpCoinsPercent) || 0),
            ) / 100;
        for (let [u, member] of r.members)
          if (u !== m.winner) {
            let lose = root.users[u],
              n = Math.floor(lose.coins * percent);
            lose.coins -= n;
            win.coins += n;
            let i = member.stakeItem;
            if (i && m.cfg.settings.pvpItemStake && owned(lose, i) > 0 && !lose.gear[i]?.bound) {
              const key = give(win, byId(m.cfg.items, i));
              win.gear[key] = lose.gear[i];
              delete lose.inventory[i];
              delete lose.gear[i];
            }
          }
      }
      root.matchSettlements[r.matchId] = {
        room: r.id,
        winner: m.winner,
        time: Date.now(),
        mode: m.mode,
      };
      return root;
    });
    if (!tx.committed || !tx.snapshot.val()?.matchSettlements?.[r.matchId])
      throw Error("settlement failed");
    for (let [u, s] of r.sockets)
      send(s, {
        type: "result",
        match: snapshot(m),
        profile: profileView(tx.snapshot.val().users[u]),
      });
    r.status = "finished";
    await publishRoom(r);
  } catch (e) {
    console.error("settlement error", e.name);
    r.status = "playing";
    return;
  } finally {
    if (r.status === "finished")
      for (let u of r.members.keys()) playing.delete(u);
  }
}
let ticks = 0;
setInterval(() => {
  ticks++;
  for (let r of rooms.values()) {
    if (r.status !== "playing") continue;
    let elapsed = Date.now() - r.started;
    if (elapsed < 3500 && r.sockets.size < r.members.size) continue;
    if (elapsed > 30 * 60 * 1000) {
      r.match.ended = true;
      r.match.winner = null;
    }
    let inputs = {};
    for (let [u, i] of Object.entries(r.inputs))
      if (Date.now() - i.at < 500) {
        inputs[u] = { ...i };
        delete i.quick;
        delete i.rally;
        delete i.tap;
      }
    step(r.match, 0.05, inputs);
    if (ticks % 3 === 0)
      for (let s of r.sockets.values())
        send(s, { type: "state", match: snapshot(r.match) });
    if (r.match.ended) finish(r);
  }
}, 50);
setInterval(() => {
  for (let [id, r] of rooms)
    if (
      (r.status === "waiting" && Date.now() - r.created > 3600000) ||
      (r.status === "finished" && Date.now() - r.started > 3600000)
    ) {
      rooms.delete(id);
      db.ref("rooms/" + id)
        .remove()
        .catch(() => {});
    }
  for (let [k, v] of rates) if (Date.now() - v.t > 120000) rates.delete(k);
}, 60000).unref();
server.listen(+PORT, local ? "127.0.0.1" : "0.0.0.0", () =>
  console.log("Deaw School Fighter API available on port", PORT),
);
