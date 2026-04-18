import type { Server } from "socket.io";

// `server.js` owns the CommonJS runtime singleton. Route handlers import through this
// wrapper so the rest of the app stays in normal TypeScript/ESM shape.
const socketRuntime = require("./socket-runtime.js") as {
  getIO: () => Server | null;
};

export function getIO() {
  return socketRuntime.getIO();
}
