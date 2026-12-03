// Preserve the complete OpenNext worker and all its named bindings.
import app from "./.open-next/worker.js";
import { handleRooms } from "./rooms/worker.mjs";
export * from "./.open-next/worker.js";
export { ArcadeRoom } from "./rooms/worker.mjs";
export default {
  ...app,
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/api/rooms")
      return handleRooms(request, env);
    return app.fetch(request, env, ctx);
  },
};
