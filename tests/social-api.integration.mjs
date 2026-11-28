// Requires a disposable local database and local server; never points at production.
import assert from "node:assert/strict";
import { randomUUID, createHmac } from "node:crypto";
import pg from "pg";
import { readFile } from "node:fs/promises";
const base = new URL(process.env.SOCIAL_TEST_URL || "http://localhost:3317");
const database = new URL(process.env.SOCIAL_TEST_DATABASE_URL || "postgresql:///w2w_social_codex_test?host=/var/run/postgresql");
assert.equal(base.hostname, "localhost");
assert.equal(database.pathname, "/w2w_social_codex_test");
assert.equal(database.searchParams.get("host"), "/var/run/postgresql");
const secret = process.env.BETTER_AUTH_SECRET;
assert.ok(secret);
const pool = new pg.Pool({ connectionString: database.toString() });
const users = [randomUUID(), randomUUID(), randomUUID()];
const tokens = users.map(() => randomUUID());
const movie = String(Math.floor(100000000 + Math.random() * 800000000));
const cookie = (i) => `better-auth.session_token=${encodeURIComponent(`${tokens[i]}.${createHmac("sha256", secret).update(tokens[i]).digest("base64")}`)}`;
async function api(path, index, body) {
  const response = await fetch(new URL(path, base), { method: body ? "POST" : "GET", headers: { "content-type": "application/json", ...(index === null ? {} : { cookie: cookie(index) }) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, data: await response.json() };
}
try {
  for (let i = 0; i < users.length; i++) {
    await pool.query('insert into "user" (id,name,email) values ($1,$2,$3)', [users[i], `Test ${i}`, `${users[i]}@example.invalid`]);
    await pool.query("insert into session (id,token,user_id,expires_at) values ($1,$2,$3,now()+interval '1 hour')", [randomUUID(), tokens[i], users[i]]);
  }
  await pool.query("insert into movies (id,original_title) values ($1,'Test Film')", [movie]);
  await pool.query("insert into friends (user_id,friend_user_id) values ($1,$2),($2,$1)", [users[0], users[1]]);
  await pool.query("insert into lists (user_id,id,name,visibility) values ($1,'watched','Watched','public')", [users[0]]);
  const chatId = randomUUID();
  await pool.query("insert into chats (id, participants) values ($1,$2)", [chatId, JSON.stringify([users[0], users[1]])]);
  await pool.query("insert into messages (id,chat_id,sender_id,type,movie_id) values ($1,$2,$3,'movie_recommendation',$4)", [randomUUID(), chatId, users[0], movie]);
  const migration = await readFile(new URL("../drizzle/0005_gifted_plazm.sql", import.meta.url), "utf8");
  await pool.query(migration.slice(migration.indexOf('INSERT INTO "recommendations"')));
  assert.equal(Number((await pool.query("select count(*) from recommendations where sender_id=$1 and recipient_id=$2 and movie_id=$3", [users[0], users[1], movie])).rows[0].count), 1);
  await pool.query("delete from recommendations where sender_id=$1 and recipient_id=$2 and movie_id=$3", [users[0], users[1], movie]);
  const send = { recipientId: users[1], movieId: movie };
  assert.equal((await api("/api/recommendations", null)).status, 401);
  assert.equal((await api("/api/recommendations", 2, send)).status, 403);
  assert.equal((await api("/api/recommendations", 0, send)).data.alreadySent, false);
  assert.equal((await api("/api/recommendations", 0, send)).data.alreadySent, true);
  assert.equal((await api("/api/recommendations", 1)).data.length, 1);
  assert.equal((await api("/api/recommendations", 2)).data.length, 0);
  const save = { action: "save", senderId: users[0], movieId: movie };
  assert.equal((await api("/api/recommendations", 2, save)).status, 404);
  assert.equal((await api("/api/recommendations", 1, save)).status, 200);
  assert.equal((await api("/api/recommendations", 1, save)).status, 200);
  assert.equal(Number((await pool.query("select count(*) from wishlist where user_id=$1 and movie_id=$2", [users[1], movie])).rows[0].count), 1);
  await pool.query("insert into watch_logs (user_id,movie_id,is_watched,watched_at) values ($1,$2,true,now())", [users[0], movie]);
  assert.equal((await api("/api/activity", 1)).data.length, 1);
  for (const watched of [false, true, false, true]) await pool.query("update watch_logs set is_watched=$3 where user_id=$1 and movie_id=$2", [users[0], movie, watched]);
  assert.equal((await api("/api/activity", 1)).data.length, 1);
  await pool.query("update lists set visibility='private' where user_id=$1 and id='watched'", [users[0]]);
  assert.equal((await api("/api/activity", 1)).data.length, 0);
  await pool.query("update lists set visibility='public' where user_id=$1 and id='watched'", [users[0]]);
  await pool.query("delete from watch_logs where user_id=$1 and movie_id=$2", [users[0], movie]);
  assert.equal((await api("/api/activity", 1)).data.length, 0);
  console.log("Social API authorization, deduplication, activity and privacy checks passed");
} finally {
  await pool.query("delete from chats where participants @> $1::jsonb", [JSON.stringify([users[0]])]);
  await pool.query('delete from "user" where id = any($1::text[])', [users]);
  await pool.query("delete from movies where id=$1", [movie]);
  await pool.end();
}
