// Use globalThis so the singleton survives across Next.js webpack module
// boundaries. server.js sets it via native require; API routes read it via
// webpack's require — both resolve to the same globalThis object.
const _key = "__mediamarkt_io__";

function setIO(io) {
  globalThis[_key] = io;
}

function getIO() {
  return globalThis[_key] ?? null;
}

function buildRoomsSnapshot(io) {
  const roomsData = [];

  for (const [room, participants] of io.sockets.adapter.rooms.entries()) {
    if (io.sockets.adapter.sids.has(room)) {
      continue;
    }

    const clients = [];
    for (const sid of participants) {
      const clientSocket = io.sockets.sockets.get(sid);
      if (!clientSocket) {
        continue;
      }

      clients.push({
        id: sid,
        type: clientSocket.data.userType || "unknown"
      });
    }

    roomsData.push({
      room,
      clients
    });
  }

  return roomsData;
}

module.exports = {
  setIO,
  getIO,
  buildRoomsSnapshot
};
