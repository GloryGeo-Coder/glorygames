import {
  aliasPattern,
  edition,
} from "../../public/games/_shared/tournament.mjs";
import type { getNeonSql } from "./neon";
type SQL = ReturnType<typeof getNeonSql>;
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
// Only explicit tournament entries have the star prefix. Normal guest names
// are filtered to ASCII by communityName. Rank before limiting the display.
export function standings(sql: SQL, n: number, alias: string) {
  const t = edition(n);
  return sql`WITH best AS (
 SELECT s."playerName" AS name,MAX(s.value)::int AS score
 FROM public."DailyChallengeScore" s
 JOIN public."DailyChallenge" d ON d.id=s."challengeId"
 JOIN public."Game" g ON g.id=d."gameId"
 WHERE g.slug=${t.slug} AND d.day>=${day(t.start)} AND d.day<${day(t.end)}
 AND s."userId" IS NULL AND s."playerName" ~ ${aliasPattern}
 GROUP BY s."playerName"
 ), ranked AS (
 SELECT name,score,(rank() OVER(ORDER BY score DESC))::int AS rank,
 (row_number() OVER(ORDER BY score DESC,name))::int AS position,
 (count(*) OVER())::int AS total FROM best
 ) SELECT * FROM ranked WHERE position<=25 OR name=${alias} ORDER BY position`;
}
// The database statement clock also determines the daily score bucket.
// A request crossing midnight must never write to the next competition.
export function submit(
  sql: SQL,
  n: number,
  alias: string,
  score: number,
  rate: string,
) {
  const t = edition(n);
  return sql`SELECT wga_community_private.submit_score(${t.slug},NULL,${alias},${score},'daily',true,${rate}) AS result
 WHERE statement_timestamp() >= ${new Date(t.start).toISOString()}::timestamptz
 AND statement_timestamp() < ${new Date(t.end).toISOString()}::timestamptz`;
}
