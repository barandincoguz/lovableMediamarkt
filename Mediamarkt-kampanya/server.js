const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");
const {
  setIO,
  buildRoomsSnapshot
} = require("./src/lib/socket-runtime.js");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const httpServer = createServer((req, res) => handle(req, res));
    const io = new Server(httpServer, {
      path: "/socket.io",
      cors: {
        origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : "*",
        methods: ["GET", "POST"]
      }
    });

    const notifyRooms = () => {
      io.emit("rooms-info", buildRoomsSnapshot(io));
    };

    const broadcastLog = (level, message, context = {}) => {
      io.to("panel-observer").emit("log", {
        timestamp: new Date().toISOString(),
        level,
        message,
        context
      });
    };

    io.on("connection", (socket) => {
      socket.data.userType = "guest";

      socket.on("join-room", (room, data = {}) => {
        try {
          socket.join(room);
          socket.data.userType = data.userType || "guest";
          notifyRooms();

          if (socket.data.userType === "guest") {
            const slug = room.replace("room-", "");
            io.to("panel-observer").emit("guest-joined", { room, slug });
            broadcastLog("info", `Guest joined room: ${slug}`, { room });
          }
        } catch (error) {
          console.error("[SOCKET ERROR] join-room:", error);
          broadcastLog("error", "Socket join-room failure", { error: error.message });
        }
      });

      socket.on("leave-room", (room) => {
        try {
          socket.leave(room);
          notifyRooms();
        } catch (error) {
          console.error("[SOCKET ERROR] leave-room:", error);
        }
      });

      socket.on("req-step", (room, data) => {
        try {
          io.to(room).emit("req-step", data);
          broadcastLog("info", `Step request sent to room: ${room}`, { data });
        } catch (error) {
          console.error("[SOCKET ERROR] req-step:", error);
          broadcastLog("error", "Socket req-step failure", { error: error.message });
        }
      });

      socket.on("step-updated", (room, data) => {
        try {
          io.to(room).emit("step-updated", data);
          broadcastLog("info", `Step updated in room: ${room}`);
        } catch (error) {
          console.error("[SOCKET ERROR] step-updated:", error);
        }
      });

      socket.on("session-reset", (room, data) => {
        try {
          io.to(room).emit("session-reset", data);
          broadcastLog("warn", `Session reset requested for room: ${room}`);
        } catch (error) {
          console.error("[SOCKET ERROR] session-reset:", error);
        }
      });

      socket.on("panel-message", (room, data) => {
        try {
          io.to(room).emit("panel-message", data);
          broadcastLog("info", `Panel message sent to room: ${room}`, { data });
        } catch (error) {
          console.error("[SOCKET ERROR] panel-message:", error);
        }
      });

      socket.on("disconnect", () => {
        try {
          notifyRooms();
        } catch (error) {
          console.error("[SOCKET ERROR] disconnect:", error);
        }
      });
    });

    setIO(io);

    httpServer
      .once("error", (error) => {
        console.error(error);
        process.exit(1);
      })
      .listen(port, hostname, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
      });
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
