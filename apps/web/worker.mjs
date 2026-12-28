// Preserve the complete OpenNext worker and all its named bindings.
import app from "./.open-next/worker.js";
import { handleRooms } from "./rooms/worker.mjs";
export * from "./.open-next/worker.js";
export { ArcadeRoom } from "./rooms/worker.mjs";
export { GameTotals } from "./analytics/worker.mjs";
export default {
  ...app,
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.origin === "http://webgamearena.com" &&
        (request.method === "GET" || request.method === "HEAD") &&
        !url.pathname.startsWith("/api/") && !request.headers.has("Upgrade")) {
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    if (new URL(request.url).pathname === "/api/rooms")
      return handleRooms(request, env);
    if (new URL(request.url).pathname.startsWith("/studio/analytics")) {
      return Promise.resolve(app.fetch(request, env, ctx)).then(result => {
        const response = new Response(result.body, result);
        response.headers.set("Cache-Control", "private, no-store");
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
        return response;
      });
    }
    return app.fetch(request, env, ctx);
  },
};
