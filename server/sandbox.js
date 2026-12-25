// Ephemeral loopback service. Never connects to Firebase.
import { randomUUID } from "node:crypto";
import { freshProfile } from "../js/data.js";
let state = {},
  sessions = new Map(),
  passwords = new Map();
const snap = (v) => ({
  exists: () => v != null,
  val: () => structuredClone(v ?? null),
});
export const db = {
  ref(path = "") {
    let parts = path.split("/").filter(Boolean);
    const read = () => parts.reduce((v, k) => v?.[k], state);
    const write = (x) => {
      if (!parts.length) state = x;
      else {
        let v = state;
        for (let k of parts.slice(0, -1)) v = v[k] ??= {};
        v[parts.at(-1)] = structuredClone(x);
      }
    };
    return {
      get: async () => snap(read()),
      set: async (x) => write(x),
      remove: async () => write(null),
      transaction: async (fn) => {
        let v = fn(structuredClone(read()));
        if (v !== undefined) write(v);
        return { snapshot: snap(read()), committed: v !== undefined };
      },
    };
  },
};
export function sign(body, reg) {
  const u = body.username,
    pw = body.password;
  if (
    !/^[\p{L}\p{M}\p{N}_-]{1,24}$/u.test(u) ||
    Object.hasOwn(Object.prototype, u) ||
    !pw ||
    pw.length < 6 ||
    reg === passwords.has(u) ||
    (!reg && pw !== passwords.get(u))
  )
    throw Object.assign(Error("ชื่อหรือรหัสผิดหรือซ้ำ"), { status: 400 });
  if (reg) {
    passwords.set(u, pw);
    (state.users ??= {})[u] = freshProfile(u);
  }
  const token = randomUUID();
  sessions.set(token, { username: u, uid: u, admin: false });
  return { token, profile: state.users[u] };
}
export function identity(token) {
  if (!sessions.has(token))
    throw Object.assign(Error("เข้าสู่ระบบก่อน"), { status: 401 });
  return sessions.get(token);
}
export const auth = { updateUser: (u, v) => passwords.set(u, v.password) };
