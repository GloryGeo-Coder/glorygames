import { metricsEnv } from '@/lib/metricsServer';
import { GAME_CATALOG } from '@/lib/gameCatalog';
import { ANALYTICS_ENABLED } from '@/lib/publicAnalytics';

const reply = (status:number) => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request) {
  const origin = new URL(request.url).origin;
  if (!ANALYTICS_ENABLED || !['https://webgamearena.com','https://www.webgamearena.com'].includes(origin) ||
      request.headers.get('origin') !== origin || request.headers.get('sec-fetch-site') !== 'same-origin' ||
      request.headers.get('content-type') !== 'application/json') return reply(403);
  if (!request.body || Number(request.headers.get('content-length')) > 160) return reply(413);
  // Also enforce the byte limit when the edge omits Content-Length.
  let data;
  try {
    const reader = request.body.getReader();
    const buffer = new Uint8Array(160);
    let length = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (length + chunk.value.length > buffer.length) {
        void reader.cancel().catch(()=>{});
        return reply(413);
      }
      buffer.set(chunk.value,length);
      length += chunk.value.length;
    }
    data = JSON.parse(new TextDecoder().decode(buffer.subarray(0,length)));
  } catch { return reply(400); }
  if (!data || Object.keys(data).length !== 3) return reply(400);
  const {kind,game,seconds} = data;
  if (!['visit','launch','start','time'].includes(kind) || typeof game !== 'string' ||
      (kind === 'visit' ? game !== '' : !Object.hasOwn(GAME_CATALOG,game)) ||
      (kind === 'time' ? !(Number.isInteger(seconds) && seconds >= 1 && seconds <= 20) : seconds !== 0)) return reply(400);
  try {
    const {counter,limit} = metricsEnv();
    const key = request.headers.get('cf-connecting-ip');
    if (!key || !(await limit.limit({key})).success) return reply(429);
    await counter.count(kind,game,seconds);
    return reply(204);
  } catch {return reply(503);}
}
