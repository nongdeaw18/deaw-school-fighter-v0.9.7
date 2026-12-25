// Run once privately after Firebase setup. Never commit account secrets.
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getDatabase } from "firebase-admin/database";
import { freshProfile } from "../js/data.js";
const { ADMIN_USERNAME, FIREBASE_DATABASE_URL } = process.env;
const username = String(ADMIN_USERNAME || "")
  .trim()
  .toLowerCase();
if (!/^[\p{L}\p{M}\p{N}_-]{2,24}$/u.test(username) || !FIREBASE_DATABASE_URL)
  throw Error("Set ADMIN_USERNAME and FIREBASE_DATABASE_URL");
const app = initializeApp({
    credential: applicationDefault(),
    databaseURL: FIREBASE_DATABASE_URL,
  }),
  auth = getAuth(app),
  db = getDatabase(app);
let email =
  Buffer.from(username).toString("hex") + "@deaw-school-fighter.invalid";
let user;
try {
  user = await auth.getUserByEmail(email);
} catch {
  throw Error(
    "Register your account in the game first, then run this script privately",
  );
}
const id = (await db.ref("uids/" + user.uid).get()).val();
if (id !== username) throw Error("Account mapping mismatch");
await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: true });
console.log("Admin claim set. Sign out and login again.");
