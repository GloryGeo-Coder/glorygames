import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { getSessionUser } from './auth';

type Row = {game:string, visits:number, launches:number, starts:number, seconds:number};
type Counter = {
  count(kind:string,game:string,seconds:number):Promise<void>;
  report(days:number):Promise<Row[]>;
};
export function metricsEnv() {
  const {env} = getCloudflareContext();
  const bindings = env as unknown as {
    GAME_TOTALS: {getByName(name:string):Counter};
    METRIC_LIMIT: {limit(args:{key:string}):Promise<{success:boolean}>};
  };
  return {counter:bindings.GAME_TOTALS.getByName('daily'),limit:bindings.METRIC_LIMIT};
}
export async function isOwner() {
  const id = process.env.WGA_ANALYTICS_OWNER_ID;
  if (!id) return false;
  const user = await getSessionUser();
  return !!user && user.id === id;
}
