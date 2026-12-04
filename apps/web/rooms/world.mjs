import {
  calendar,
  monthOf,
  phase,
  shift,
  start,
  launch,
} from "../src/lib/world.mjs";
const fail = (status, error) => ({ status, error });
const valid = (m) =>
  typeof m === "string" && /^20\d\d-(0[1-9]|1[012])$/.test(m) && m >= launch;
export function initWorld(sql) {
  sql.exec(
    "CREATE TABLE IF NOT EXISTS world_entries(season TEXT,owner TEXT,alias TEXT,club TEXT,team INTEGER,seed INTEGER,final INTEGER DEFAULT 0,place INTEGER,PRIMARY KEY(season,owner))",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS world_months(month TEXT,season TEXT,owner TEXT,a INTEGER DEFAULT 0,b INTEGER DEFAULT 0,c INTEGER DEFAULT 0,updated INTEGER,points INTEGER,position INTEGER,PRIMARY KEY(month,owner))",
  );
  sql.exec(
    "CREATE INDEX IF NOT EXISTS world_by_season ON world_months(season,owner)",
  );
  sql.exec("CREATE TABLE IF NOT EXISTS world_locks(label TEXT PRIMARY KEY)");
}
// Rank each game separately so a high-scoring game cannot dominate the season.
// Lock finished months before accepting any change, including withdrawals.
const monthly = `WITH ranked AS (SELECT *,rank() OVER(ORDER BY a DESC) ra,rank() OVER(ORDER BY b DESC) rb,rank() OVER(ORDER BY c DESC) rc FROM world_months WHERE month=?),
 scored AS (SELECT *,(CASE WHEN min(a,b,c)>0 THEN (999/ra+1)+(999/rb+1)+(999/rc+1) ELSE 0 END) pts FROM ranked),
 board AS (SELECT *,(row_number() OVER(ORDER BY pts DESC,updated,owner)) pos FROM scored)`;
const seasonal = `WITH totals AS (SELECT owner,sum(points) pts,sum(points>0) completed,max(CASE WHEN points>0 THEN updated END) reached FROM world_months WHERE season=? GROUP BY owner),
 board AS (SELECT e.*,coalesce(t.pts,0) pts,coalesce(t.completed,0) completed,row_number() OVER(ORDER BY coalesce(t.pts,0) DESC,coalesce(t.completed,0) DESC,t.reached,e.owner) pos FROM world_entries e LEFT JOIN totals t ON t.owner=e.owner WHERE e.season=?)`;
function settle(run, s, now) {
  const once = (label, fn) => {
    if (run("SELECT 1 FROM world_locks WHERE label=?", label).length) return;
    fn();
    run("INSERT INTO world_locks VALUES(?)", label);
  };
  for (const m of s.months) {
    if (start(m) > now) continue;
    const calculate = () =>
      run(
        monthly +
          " UPDATE world_months SET points=r.pts,position=r.pos FROM board r WHERE world_months.month=? AND world_months.owner=r.owner",
        m,
        m,
      );
    if (now >= Math.min(s.cut, start(shift(m, 1))))
      once("month:" + m, calculate);
  }
  if (now >= s.cut)
    once("draw:" + s.first, () =>
      run(
        seasonal +
          " UPDATE world_entries SET seed=r.pos FROM board r WHERE world_entries.season=? AND world_entries.owner=r.owner AND r.pts>0 AND r.pos<=8",
        s.first,
        s.first,
        s.first,
      ),
    );
  if (now >= s.end)
    once("podium:" + s.first, () =>
      run(
        "WITH ranked AS (SELECT owner,row_number() OVER(ORDER BY final DESC,seed) p FROM world_entries WHERE season=? AND seed IS NOT NULL AND final>0) UPDATE world_entries SET place=r.p FROM ranked r WHERE world_entries.season=? AND world_entries.owner=r.owner",
        s.first,
        s.first,
      ),
    );
}
export function world(sql, owner, alias, action, d, now) {
  const run = (q, ...params) => sql.exec(q, ...params).toArray(),
    current = monthOf(now);
  if (current < launch)
    return fail(409, "The first season opens in December 2026.");
  if (action === "worldHonours") {
    // Only seasons with entries need finalising when nobody visited at rollover.
    for (const { season } of run(
      "SELECT DISTINCT season FROM world_entries WHERE season<? AND NOT EXISTS(SELECT 1 FROM world_locks WHERE label='podium:'||season)",
      current,
    ))
      settle(run, calendar(season), now);
    return {
      rows: run(
        "SELECT season,alias,place,final,owner IS ? mine FROM world_entries WHERE place IS NOT NULL AND (place<=3 OR owner=?) ORDER BY season DESC,place",
        owner,
        owner,
      ),
    };
  }
  const month = d.month ?? current;
  if (!valid(month) || month > current)
    return fail(400, "Choose a month that has started.");
  const s = calendar(month),
    season = s.first,
    state = phase(s, now);
  if (action !== "worldRead" && !owner)
    return fail(403, "Enter from your Hall browser.");
  settle(run, s, now);
  const me = () =>
    run(
      "SELECT seed,final,team,club,place FROM world_entries WHERE season=? AND owner=?",
      season,
      owner,
    )[0];
  if (action === "worldEnter") {
    if (month !== current || state !== "qualifying" || d.publish !== true)
      return fail(
        409,
        "Qualification is closed or publication was not confirmed.",
      );
    run(
      "INSERT OR IGNORE INTO world_entries(season,owner,alias) VALUES(?,?,?)",
      season,
      owner,
      alias,
    );
  } else if (action === "worldScore") {
    const m = me(),
      i = d.round;
    if (
      !m ||
      month !== current ||
      !Number.isInteger(i) ||
      i < 0 ||
      i > 3 ||
      !Number.isSafeInteger(d.score) ||
      d.score < 1 ||
      d.score > 2000000000
    )
      return fail(409, "Check your entry, month and score.");
    if (i === 3) {
      if (state !== "final" || !m.seed || d.slug !== s.final.slug)
        return fail(
          403,
          "The finale is open only to this season’s finalists during the final five days.",
        );
      run(
        "UPDATE world_entries SET final=max(final,?) WHERE season=? AND owner=?",
        d.score,
        season,
        owner,
      );
    } else {
      if (state !== "qualifying" || d.slug !== s.rounds[i].slug)
        return fail(409, "This qualifier is closed.");
      const col = ["a", "b", "c"][i];
      run(
        "INSERT INTO world_months(month,season,owner,updated," +
          col +
          ") VALUES(?,?,?,?,?) ON CONFLICT(month,owner) DO UPDATE SET " +
          col +
          "=excluded." +
          col +
          ",updated=excluded.updated,points=NULL,position=NULL WHERE excluded." +
          col +
          ">world_months." +
          col,
        month,
        season,
        owner,
        now,
        d.score,
      );
    }
  } else if (action === "worldTeam") {
    if (
      !me() ||
      month !== current ||
      state !== "qualifying" ||
      (d.team !== null &&
        (!d.club || !Number.isInteger(d.team) || !d.teams[d.team]))
    )
      return fail(
        409,
        "Choose a team in an active league during qualification.",
      );
    run(
      "UPDATE world_entries SET club=?,team=? WHERE season=? AND owner=?",
      d.team === null ? null : d.club,
      d.team,
      season,
      owner,
    );
  } else if (action === "worldRemove") {
    run("DELETE FROM world_months WHERE season=? AND owner=?", season, owner);
    run("DELETE FROM world_entries WHERE season=? AND owner=?", season, owner);
  } else if (action !== "worldRead")
    return fail(400, "Unknown championship action.");
  // Only refresh the open month. Closed monthly positions never move.
  if (
    state === "qualifying" &&
    (action === "worldScore" || action === "worldRemove")
  ) {
    // Use a separate live calculation: stored totals must not mask rank changes.
    run(
      monthly +
        " UPDATE world_months SET points=r.pts,position=r.pos FROM board r WHERE world_months.month=? AND world_months.owner=r.owner AND (world_months.points IS NOT r.pts OR world_months.position IS NOT r.pos)",
      current,
      current,
    );
  }
  const self = me();
  const monthlyRows = run(
    "SELECT e.alias,m.a,m.b,m.c,m.points pts,m.position pos,e.owner IS ? mine FROM world_months m JOIN world_entries e ON e.season=m.season AND e.owner=m.owner WHERE m.month=? AND (m.position<=25 OR e.owner=?) ORDER BY m.position",
    owner,
    month,
    owner,
  );
  const ladder = run(
    seasonal +
      " SELECT alias,pts,completed,pos,seed,final,place,owner IS ? mine FROM board WHERE pos<=25 OR owner=? OR seed IS NOT NULL ORDER BY pos",
    season,
    season,
    owner,
    owner,
  );
  const finalists = run(
    "SELECT alias,seed,final,place,owner IS ? mine FROM world_entries WHERE season=? AND seed IS NOT NULL ORDER BY final DESC,seed",
    owner,
    season,
  );
  const group = d.club
    ? run(
        seasonal +
          " SELECT alias,team,pts,seed,final,place FROM (SELECT *,row_number() OVER(PARTITION BY team ORDER BY pts DESC,alias) n FROM board WHERE club=?) WHERE n<=3 ORDER BY pts DESC,alias",
        season,
        season,
        d.club,
      )
    : [];
  return {
    now,
    current,
    month,
    alias,
    entered: !!self,
    seed: self?.seed ?? null,
    linked: !!self?.club,
    team: self?.club && self.club === d.club ? self.team : null,
    league: d.club ? { title: d.title, teams: d.teams, group } : null,
    monthly: monthlyRows,
    ladder,
    finalists,
  };
}
