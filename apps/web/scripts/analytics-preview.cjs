// Loopback-only UI fixture. No Google, Cloudflare or production database.
const esbuild=require('esbuild'),http=require('node:http'),fs=require('node:fs');
const opts={bundle:true,write:false,jsx:'automatic',define:{'process.env.NEXT_PUBLIC_GA4_ENABLED':'"true"','process.env.NODE_ENV':'"production"'}};
const events=[];
async function serve() {
 const out=await esbuild.build({...opts,stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
  import {createRoot} from 'react-dom/client';
  import Footer from './src/components/SiteFooter';
  import Choices from './src/components/AnalyticsChoices';
  import Studio from './src/app/studio/analytics/page';
  const append=document.head.appendChild.bind(document.head);
  document.head.appendChild=(s)=>{if(s.tagName==='SCRIPT'){queueMicrotask(()=>s.onload());return s}return append(s)};
  const root=createRoot(document.getElementById('app'));
  if(location.pathname==='/report'){
    Studio({searchParams:Promise.resolve({})}).then(x=>root.render(x));
  }else root.render(<div className="appShell"><header className="wgaHeader">WebGameArena</header><a data-arcade-launch="stack-tower" target="_blank" rel="noopener noreferrer" href="/games/stack-tower/index.html">Play Stack Tower</a><a href="/report">Local report</a><Footer><Choices enabled={true}/></Footer></div>);
 `},outfile:'out.js',plugins:[{name:'fixtures',setup(b){
   b.onResolve({filter:/^(next\/(navigation|link)|@\/lib\/(metricsServer|siteTraffic))$/},a=>({path:a.path,namespace:'fake'}));
   b.onLoad({filter:/.*/,namespace:'fake'},()=>({contents:`export const siteTraffic=async()=>null;export const usePathname=()=>location.pathname;export const notFound=()=>{throw Error()}; export default 'a';export const isOwner=async()=>true;export const metricsEnv=()=>({counter:{report:()=>fetch('/totals').then(r=>r.json())}})`}));
   b.onLoad({filter:/publicAnalytics.ts$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace('["webgamearena.com", "www.webgamearena.com"]','["127.0.0.1"]'),loader:'ts'}))
 }}]});
 const css=['globals','future-play'].map(n=>fs.readFileSync('src/app/'+n+'.css','utf8')).join('\n');
 const server=http.createServer(async(req,res)=>{
   res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'");
   if(req.url==='/api/metrics'&&req.method==='POST'){let raw='';for await(const part of req)raw+=part;events.push(JSON.parse(raw));return res.end('ok')}
   if(req.url==='/totals'){
     const count=k=>events.filter(e=>e.kind===k).length;
     return res.end(JSON.stringify([{game:'',visits:count('visit'),launches:0,starts:0,seconds:0},{game:'stack-tower',visits:0,launches:count('launch'),starts:count('start'),seconds:events.reduce((n,e)=>n+e.seconds,0)}]));
   }
   if(req.url==='/site.js'||req.url==='/site.css'){
     const js=req.url.endsWith('js');res.setHeader('Content-Type',js?'text/javascript':'text/css');
     return res.end((js?'':css)+out.outputFiles.find(f=>f.path.endsWith(js?'.js':'.css')).text);
   }
   if(req.url==='/games/_shared/play-meter.mjs'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('public'+req.url))}
   res.setHeader('Content-Type','text/html;charset=utf-8');
   if(req.url==='/games/stack-tower/index.html')return res.end('<button>Test block input</button><script type="module" src="/games/_shared/play-meter.mjs"></script>');
   if(req.url==='/phone')return res.end('<iframe width="390" height="844" src="/"></iframe><iframe width="320" height="680" src="/report"></iframe>');
   if(!['/','/report','/games','/login'].includes(req.url)){res.statusCode=404;return res.end()}
   res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/site.css"><div id="app"></div><script src="/site.js"></script>')
 });
 if (process.argv.includes('--test-popup')) {
   const {chromium}=require(process.env.WGA_PLAYWRIGHT || 'playwright');
   const browser=await chromium.launch({executablePath:process.env.WGA_CHROME});
   try {
     await require('./analytics-popup-browser.cjs')(browser, 'http://127.0.0.1', server.listeners('request')[0]);
   } finally { await browser.close(); }
   return;
 }
 const port=Number(process.argv[2]||4397);
 server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
 setTimeout(()=>server.close(),1200000).unref();
}
serve();
