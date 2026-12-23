import 'server-only';

// One period query. Adding daily unique IPs would count returning addresses again.
export async function siteTraffic(days:number) {
  const zone = process.env.WGA_TRAFFIC_ZONE;
  const token = process.env.WGA_TRAFFIC_TOKEN;
  if (!zone || !token || ![1,7,30].includes(days)) return null;
  const now = Date.now();
  const date = (offset:number) => new Date(now - offset*86400000).toISOString().slice(0,10);
  try {
    const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method:"POST", cache:"no-store", signal:AbortSignal.timeout(4500),
      headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
      body:JSON.stringify({
        query:`query Traffic($zone:String!, $start:Date!, $end:Date!) {
          viewer { zones(filter:{zoneTag:$zone}) {
            httpRequests1dGroups(limit:1,filter:{date_geq:$start,date_leq:$end}) {
              uniq { uniques } sum { pageViews }
            }
          } }
        }`,
        variables:{zone,start:date(days-1),end:date(0)}
      })
    });
    if (!response.ok) return null;
    const data = await response.json();
    const row = data?.data?.viewer?.zones?.[0]?.httpRequests1dGroups?.[0];
    if (data.errors?.length || !Number.isSafeInteger(row?.uniq?.uniques) || !Number.isSafeInteger(row?.sum?.pageViews)) return null;
    return {ips:row.uniq.uniques,views:row.sum.pageViews};
  } catch { return null; }
}
