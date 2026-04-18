import type { NitroApp } from "nitropack";
import { Server as Engine } from "engine.io";
import { Server, Socket } from "socket.io";
import { defineEventHandler } from "h3";

export default defineNitroPlugin((nitroApp: NitroApp) => {
  const engine = new Engine();
  const io = new Server({
    // pingInterval: 5000,
    // pingTimeout: 3000,
  });
  io.bind(engine);

  // ------------------------
  // Global adapter eventleri
  // ------------------------
  io.of("/").adapter.on("create-room", (room) => { })
  io.of("/").adapter.on("join-room", (room, id) => { })
  io.of("/").adapter.on("leave-room", (room, id) => { })

  // ------------------------
  // Connection eventleri
  // ------------------------

  const notifyRoomsData = () => {
    const rooms = io.sockets.adapter.rooms;
    const sids = io.sockets.adapter.sids;
    const roomsData: any[] = [];

    for (const [room, participants] of rooms) {
      // Eğer room bir socket.id ise, bu gerçek oda değil -> atla
      if (sids.has(room)) continue;
      const clients: any[] = [];
      for (const sid of participants) {
        const clientSocket = io.sockets.sockets.get(sid); // Socket objesini al
        if (clientSocket) {
          clients.push({
            id: sid,
            type: clientSocket.data.userType || "unknown"
          });
        }
      }
      roomsData.push({
        room,
        clients
      });
    }
    io.emit('rooms-info', roomsData)

    // console.log("Rooms Data:", JSON.stringify(roomsData, null, 2));
    return roomsData;
  };

  io.on("connection", (socket) => {
    console.log('Bir client bağlandı:', socket.id)
    socket.data.userType = "guest"; // default

    socket.on('message', (msg) => {
      console.log('Gelen mesaj:', msg)
      socket.emit('message', `Sunucudan cevap: ${msg}`)
    })
    /**
     * JOIN ROOM
     */
    socket.on("join-room", (room, data) => {
      socket.join(room);
      socket.data.userType = data.userType;
      notifyRoomsData()
    });
    /**
     * LEAVE ROOM
     */
    socket.on('leave-room', (room) => {
      socket.leave(room);
      notifyRoomsData();
    });
    /**
     * @STEPACTIONS
     * 
     */
    socket.on('req-step', (room, data) => io.to(room).emit('req-step', data))
    socket.on('step-updated', (room, data) => io.to(room).emit('step-updated', data))
    socket.on('gift-field-cleared', (room, data) => io.to(room).emit('gift-field-cleared', data))

    /**
     * @DICSONNECTING
     * Bağlantı tamamen kopmadan hemen önce tetiklenir.
     * Socket hâlâ odalardadır → socket.rooms içinde tüm odaları görebilirsin.
     */
    socket.on("disconnecting", () => { });


    /**
     * @DISCONNECT
     * Bağlantı tamamen koptuktan sonra tetiklenir.
     * Bu noktada socket.rooms boştur, çünkü Socket.IO bu aşamada soketi tüm odalardan çıkarmıştır.
     */
    socket.on('disconnect', () => {
      notifyRoomsData()
    })
  })

  // ------------------------
  // Nitro 
  // ------------------------

  nitroApp.router.use("/socket.io/", defineEventHandler({
    handler(event) {
      if (event.node?.req && event.node?.res) {
        // @ts-expect-error: `IncomingMessage`'ı `EngineRequest`'e zorla
        engine.handleRequest(event.node?.req, event.node.res);
        event._handled = true;
      }
    },
    websocket: {
      open(peer) {
        // @ts-expect-error private method and property
        engine.prepare(peer._internal.nodeReq);
        // @ts-expect-error private method and property
        engine.onWebSocket(peer._internal.nodeReq, peer._internal.nodeReq.socket, peer.websocket);
      }
    }
  }));
});