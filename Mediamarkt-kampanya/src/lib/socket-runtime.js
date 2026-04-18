let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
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
