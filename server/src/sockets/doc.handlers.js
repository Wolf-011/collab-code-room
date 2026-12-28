import { applyUpdate, getSyncState, deleteDoc } from '../services/docService.js';

// Trust Socket.io's membership, not whatever roomId the client claims.
const isMember = (socket, roomId) => roomId !== socket.id && socket.rooms.has(roomId);

// Call once. Covers room:leave, room switching and disconnect.
export function registerDocCleanup(io) {
  const nsp = io.of('/');
  nsp.adapter.on('leave-room', (roomId, socketId) => {
    const joined = nsp.sockets.get(socketId)?.data.doc;
    if (joined?.roomId === roomId) {
      io.to(roomId).emit('awareness:remove', { roomId, clientId: joined.clientId });
    }
  });
  nsp.adapter.on('delete-room', (roomId) => deleteDoc(roomId));
}

export function registerDocHandlers(socket) {
  socket.on('doc:sync', async (payload, ack) => {
    if (typeof ack !== 'function') return;
    const { roomId, clientId, stateVector } = payload ?? {};
    if (!isMember(socket, roomId)) return ack({ ok: false, error: 'Not in this room' });

    try {
      const state = await getSyncState(roomId, stateVector);
      socket.data.doc = { roomId, clientId };
      ack({ ok: true, ...state });
      // Ask existing users to re-announce their cursors to the newcomer.
      socket.to(roomId).emit('awareness:query', { roomId });
    } catch {
      ack({ ok: false, error: 'Sync failed' });
    }
  });

  socket.on('doc:update', async (payload) => {
    const { roomId, update } = payload ?? {};
    if (!isMember(socket, roomId) || !(update instanceof Uint8Array)) return;
    try {
      await applyUpdate(roomId, update); // store first...
      socket.to(roomId).emit('doc:update', { roomId, update }); // ...then relay
    } catch (err) {
      console.error('Bad doc update:', err.message);
    }
  });

  socket.on('awareness:update', (payload) => {
    const { roomId, update } = payload ?? {};
    if (!isMember(socket, roomId) || !(update instanceof Uint8Array)) return;
    socket.to(roomId).emit('awareness:update', { roomId, update }); // never stored
  });
}