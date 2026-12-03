const { Miniflare } = require("miniflare");
const { build } = require("esbuild");
module.exports = async function runtime() {
  // Exercise the deployed router, RPC and SQLite object. Next pages are served
  // separately by the production Next build in this test.
  const { outputFiles } = await build({
    entryPoints: [require("node:path").resolve(__dirname, "../worker.mjs")],
    write: false,
    bundle: true,
    format: "esm",
    external: ["cloudflare:workers"],
    plugins: [
      {
        name: "next-test",
        setup(b) {
          b.onResolve({ filter: /\.open-next\/worker\.js$/ }, () => ({
            path: "next",
            namespace: "site",
          }));
          b.onLoad({ filter: /.*/, namespace: "site" }, () => ({
            contents: 'export default {fetch(){return new Response("site")}}',
          }));
        },
      },
    ],
  });
  const mf = new Miniflare({
    durableObjectsPersist: process.env.WGA_ROOM_STORAGE,
    modules: true,
    script: outputFiles[0].text,
    compatibilityDate: "2026-05-18",
    durableObjects: {
      ARCADE_ROOMS: { className: "ArcadeRoom", useSQLite: true },
    },
    ratelimits: { ROOM_ENTRY_LIMIT: { simple: { limit: 40, period: 60 } } },
  });
  await mf.ready;
  return mf;
};
