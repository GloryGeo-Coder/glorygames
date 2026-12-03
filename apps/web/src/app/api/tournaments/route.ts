import { getNeonSql } from "@/lib/neon";
import {
  communityBody,
  communityError,
  communityRateKey,
  communityScore,
  communityWrite,
  CommunityInputError,
} from "@/lib/communityHttp";
import {
  PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED,
  PUBLIC_SCORE_SUBMISSIONS_ENABLED,
} from "@/lib/launchPolicy";
import { standings, submit } from "@/lib/tournamentBoard";
import {
  aliasFor,
  aliasPattern,
  edition,
  editionAt,
} from "../../../../public/games/_shared/tournament.mjs";
export const dynamic = "force-dynamic";
const json = (body: unknown) =>
  Response.json(body, { headers: { "Cache-Control": "private, no-store" } });
export async function GET(req: Request) {
  try {
    if (!PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED)
      throw new CommunityInputError(403, "Rankings are paused.");
    const params = new URL(req.url).searchParams,
      now = Date.now(),
      current = editionAt(now),
      n = Number(params.get("week") ?? current),
      alias = params.get("alias") || "";
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > current ||
      (alias && !new RegExp(aliasPattern).test(alias))
    )
      throw new CommunityInputError(400, "Invalid competition.");
    const rows = await standings(getNeonSql(), n, alias);
    return json({
      now,
      current,
      n,
      open: PUBLIC_SCORE_SUBMISSIONS_ENABLED && current === n,
      rows,
    });
  } catch (e) {
    return communityError(e);
  }
}
export async function POST(req: Request) {
  try {
    if (
      !PUBLIC_SCORE_SUBMISSIONS_ENABLED ||
      !PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED
    )
      throw new CommunityInputError(403, "Entries are paused.");
    const body = await communityBody(req),
      n = editionAt(Date.now());
    if (body.week !== n || body.slug !== edition(n).slug)
      throw new CommunityInputError(
        409,
        "This tournament has closed. Refresh for the new game.",
      );
    if (
      body.publish !== true ||
      typeof body.seed !== "string" ||
      !/^[a-f0-9]{32}$/.test(body.seed)
    )
      throw new CommunityInputError(400, "Confirm your public entry.");
    const score = communityScore(body.score),
      alias = await aliasFor(n, body.seed),
      rate = await communityRateKey(req);
    const result = await communityWrite((sql) =>
      submit(sql, n, alias, score, rate),
    );
    if (!result.length)
      throw new CommunityInputError(409, "This tournament has closed.");
    if (result[0].result?.ok !== true) throw Error();
    return json({ ok: true, alias });
  } catch (e) {
    return communityError(e);
  }
}
