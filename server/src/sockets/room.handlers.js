import * as roomService from "../services/roomService.js";

const ROOM_ID_RE = /^[A-Za-z0-9_-]{3,32}$/;

export function registerRoomHandlers(io, socket) {
  const leaveCurrentRoom = async () => {
    const { roomId } = socket.data;
    if (!roomId) return;
    socket.data.roomId = null;
    socket.leave(roomId);
    const users = await roomService.removeUser(roomId, socket.id);
    io.to(roomId).emit("room:users", users);
  };

  socket.on("room:join", async (payload, ack) => {
    const reply = typeof ack === "function" ? ack : () => {};
    const roomId = payload?.roomId;
    const username = typeof payload?.username === "string" ? payload.username.trim() : "";

    if (typeof roomId !== "string" || !ROOM_ID_RE.test(roomId)) {
      return reply({ ok: false, error: "Room ID must be 3-32 characters: letters, numbers, - or _" });
    }
    if (username.length < 1 || username.length > 24) {
      return reply({ ok: false, error: "Username must be 1-24 characters" });
    }

    await leaveCurrentRoom(); // switching rooms: leave the old one first
    await socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.username = username;

    const users = await roomService.addUser(roomId, socket.id, username);
    io.to(roomId).emit("room:users", users);
    reply({ ok: true, roomId, selfId: socket.id, users });
  });

  socket.on("room:leave", leaveCurrentRoom);
  socket.on("disconnect", leaveCurrentRoom);
}