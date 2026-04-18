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
        origin: "*"
      }
    });

    const notifyRooms = () => {
      io.emit("rooms-info", buildRoomsSnapshot(io));
    };

    io.on("connection", (socket) => {
      socket.data.userType = "guest";

      socket.on("join-room", (room, data = {}) => {
        socket.join(room);
        socket.data.userType = data.userType || "guest";
        notifyRooms();
      });

      socket.on("leave-room", (room) => {
        socket.leave(room);
        notifyRooms();
      });

      socket.on("req-step", (room, data) => {
        io.to(room).emit("req-step", data);
      });

      socket.on("step-updated", (room, data) => {
        io.to(room).emit("step-updated", data);
      });

      socket.on("session-reset", (room, data) => {
        io.to(room).emit("session-reset", data);
      });

      socket.on("panel-message", (room, data) => {
        io.to(room).emit("panel-message", data);
      });

      socket.on("disconnect", () => {
        notifyRooms();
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
