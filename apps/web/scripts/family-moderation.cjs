// Disposable, in-memory PostgreSQL only. No network or connection string.
const { PGlite } = require(process.env.PGLITE_PATH || "@electric-sql/pglite");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
(async () => {
  const db = new PGlite();
  const scalar = async (sql) => Object.values((await db.query(sql)).rows[0])[0];
  const denied = (sql) =>
    assert.rejects(db.query(sql), /permission denied|editor required/);
  try {
    await db.exec(`CREATE ROLE wga_runtime;
 CREATE TABLE public."User"(id text PRIMARY KEY,"displayName" text);
 CREATE TABLE public."Game"(id text PRIMARY KEY,slug text);
 CREATE TABLE public."ChatMessage"(id text PRIMARY KEY,"gameId" text,"userId" text,"playerName" text,text text,"createdAt" timestamptz,"hiddenAt" timestamptz,"reportedAt" timestamptz,"reportedBy" text);
 INSERT INTO public."User" VALUES ('editor','Editor'),('member','Player');
 INSERT INTO public."Game" VALUES ('demo','brick-blaster');`);
    for (const name of ["wga-community-restoration", "wga-community-board"])
      await db.exec(
        fs.readFileSync(
          path.resolve(__dirname, "../../../ops/security/" + name + ".sql"),
          "utf8",
        ),
      );
    await db.exec(
      "INSERT INTO wga_board.editors VALUES ('editor'); SET ROLE wga_runtime",
    );
    const p = crypto.randomUUID(),
      a = crypto.randomUUID(),
      b = crypto.randomUUID(),
      rate = "a".repeat(64);
    const edit = (actor, action, id) =>
      "SELECT wga_board.edit('" +
      actor +
      "','" +
      action +
      "','" +
      id +
      "','Test','Synthetic post')";
    const count = (fn) => "SELECT count(*)::int FROM wga_board." + fn;
    await denied("SELECT * FROM wga_board.comments");
    await denied('SELECT * FROM public."ChatMessage"');
    await denied(edit("member", "publish", p));
    await db.query(edit("editor", "publish", p));
    for (const id of [a, b])
      await db.query(
        `SELECT wga_board.respond('member','${p}','${id}','comment','Synthetic comment','${rate}')`,
      );
    const visible = () => scalar(count("replies('" + p + "',1)"));
    assert.equal(await visible(), 0);
    assert.equal(await scalar(count("pending('member')")), 0);
    assert.equal(await scalar(count("pending('editor')")), 2);
    await denied(edit("member", "approve", a));
    await denied(edit("member", "remove", b));
    await db.query(edit("editor", "approve", a));
    await db.query(edit("editor", "remove", b));
    assert.equal(await visible(), 1);
    assert.equal(await scalar(count("pending('editor')")), 0);
    await db.query(edit("editor", "remove", a));
    assert.equal(await visible(), 0);
    console.log(
      "PASS editor-only publishing, private queue, approval, rejection, removal and direct table denial",
    );
    const id = await scalar(
      `SELECT wga_community_private.post_chat('brick-blaster',NULL,'Guest','Synthetic','${rate}')->>'id'`,
    );
    const chat = () =>
      scalar(
        "SELECT count(*)::int FROM wga_community_private.chat_messages('brick-blaster',50)",
      );
    assert.equal(await chat(), 1);
    const report = `SELECT wga_community_private.report_chat('${id}',NULL,'${rate}')`;
    assert.equal(await scalar(report), true);
    assert.equal(await chat(), 0);
    assert.equal(await scalar(report), true);
    await db.exec("RESET ROLE");
    assert.equal(
      await scalar(
        'SELECT count(*)::int FROM public."ChatMessage" WHERE "reportedAt" IS NOT NULL AND "hiddenAt" IS NOT NULL',
      ),
      1,
    );
    const review = await db.exec(
      fs.readFileSync(
        path.resolve(
          __dirname,
          "../../../ops/security/family-report-review.sql",
        ),
        "utf8",
      ),
    );
    assert.equal(review[1].rows[0].message_reference, id);
    assert.equal(review[1].rows[0].hidden, true);
    assert.deepEqual(Object.keys(review[1].rows[0]), [
      "message_reference",
      "reported_at",
      "hidden",
    ]);
    assert.equal(Number(review[2].rows[0].awaiting_editor), 0);
    console.log(
      "PASS guest report, public feed suppression, duplicate handling and retained moderation evidence",
    );
  } finally {
    await db.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
