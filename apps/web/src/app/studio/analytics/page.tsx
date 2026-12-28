import { siteTraffic } from '@/lib/siteTraffic';
import { notFound } from 'next/navigation';
import { isOwner, metricsEnv } from '@/lib/metricsServer';
import { gameName } from '@/lib/playMetrics';
import styles from './report.module.css';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Studio analytics',robots:{index:false,follow:false}};
const columns = ['Launches','Starts','Active time','Time / start'];
function duration(s:number) {
  return Math.floor(s/60)+'m '+Math.round(s%60)+'s';
}

export default async function Studio({searchParams}:{searchParams:Promise<{days?:string}>}) {
  if (!await isOwner()) notFound();
  const selected = Number((await searchParams).days);
  const days = [1,7,30].includes(selected) ? selected : 7;
  const [traffic,rows] = await Promise.all([siteTraffic(days), Promise.resolve().then(()=>metricsEnv().counter.report(days)).catch(()=>null)]);
  if (!rows) return <section className={styles.report}>The analytics store is unavailable. No totals could be retrieved.</section>;
  const games = rows.filter(r=>r.game);
  const sum = (key:'visits'|'starts'|'launches'|'seconds') => rows.reduce((s,r)=>s+r[key],0);
  return <section className={styles.report}>
    <small>WEBGAMEARENA · PRIVATE STUDIO</small>
    <h1>Game activity</h1>
    <nav aria-label="Reporting period">{[1,7,30].map(n=><a key={n} aria-current={days===n?'page':undefined} href={'?days='+n}>{n===1?'Today':n+' days'}</a>)}</nav>
    <p>Through {new Date().toISOString().slice(0,16).replace('T',' ')} UTC, including today.</p>
    <h2>Site traffic</h2>
    {traffic ? <>
      <div className={styles.cards}><div>Unique IP addresses<strong>{traffic.ips.toLocaleString('en-ZA')}</strong></div><div>Page views<strong>{traffic.views.toLocaleString('en-ZA')}</strong></div></div>
      <p>Cloudflare includes automated traffic. People can share or change addresses. These totals are separate from consenting visits.</p>
    </> : <p>Cloudflare totals unavailable. Check the read-only zone connection.</p>}
    <h2>Opted-in gameplay</h2>
    <div className={styles.cards}>{[['Consenting visits',sum('visits')],['Game launches',sum('launches')],['Interactive starts',sum('starts')],['Active time',duration(sum('seconds'))]].map(([label,value])=><div key={label}>{label}<strong>{value}</strong></div>)}</div>
    <h2>Games by interactive starts</h2>
    {games.length ? <div className={styles.scroll}><table>
      <thead><tr><th scope="col">Game</th>{columns.map(v=><th scope="col" key={v}>{v}</th>)}</tr></thead>
      <tbody>{games.map(r=><tr key={r.game}>
        <th scope="row">{gameName(r.game)}</th>
        {[r.launches,r.starts,duration(r.seconds),r.starts?duration(Math.round(r.seconds/r.starts)):'—'].map((value,i)=>
          <td key={columns[i]}><span className={styles.label} aria-hidden="true">{columns[i]}</span>{value}</td>)}
      </tr>)}</tbody>
    </table></div>:<p>No measured game activity in this period.</p>}
    <h2>What counts</h2>
    <p>Each opt-in counts as a visit. Repeat visits can come from one person. For Google’s estimate of active visitors, open <a href="https://analytics.google.com/analytics/web/#/a395222771p538246177/reports/intelligenthome" rel="noreferrer">GA4</a>. For wider traffic including bots, see <a href="https://dash.cloudflare.com/" rel="noreferrer">Cloudflare</a>.</p>
    <p>A launch requires a game tab to connect. The first control input counts as a start and can include menu interaction. Time counts focused play until 30 seconds without input. Closing the original tab, browser throttling and blocking can reduce totals. Counts are estimates and exclude direct game links, embedded rooms and private pages.</p>
  </section>;
}
