import { Server } from "socket.io";
import { registerRoomHandlers } from "./room.handlers.js";
import { registerDocHandlers, registerDocCleanup } from './doc.handlers.js';

export function createSocketServer(httpServer, { clientOrigin }) {
  const io = new Server(httpServer, { cors: { origin: clientOrigin } });

  registerDocCleanup(io);

  io.on("connection", (socket) => {
    console.log(`[socket] connected ${socket.id}`);
    registerRoomHandlers(io, socket);
    registerDocHandlers(socket);
    socket.on("disconnect", (reason) =>
      console.log(`[socket] disconnected ${socket.id} (${reason})`)
    );
  });

  return io;
}