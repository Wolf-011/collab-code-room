// In-memory for Stage 1. In Stage 3 the internals move to Redis;
// the exported (async) API stays the same so handlers don't change.
const rooms = new Map(); // roomId -> Map<socketId, { socketId, username }>

export async function listUsers(roomId) {
  return [...(rooms.get(roomId)?.values() ?? [])];
}

export async function addUser(roomId, socketId, username) {
  if (!rooms.has(roomId)) rooms.set(roomId, new Map());
  rooms.get(roomId).set(socketId, { socketId, username });
  return listUsers(roomId);
}

export async function removeUser(roomId, socketId) {
  const room = rooms.get(roomId);
  if (!room) return [];
  room.delete(socketId);
  if (room.size === 0) rooms.delete(roomId); // empty rooms don't linger
  return listUsers(roomId);
}