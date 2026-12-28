import * as Y from 'yjs';
import {
  Awareness,
  applyAwarenessUpdate,
  encodeAwarenessUpdate,
  removeAwarenessStates,
} from 'y-protocols/awareness';

const REMOTE = 'remote'; // origin tag: prevents echoing updates back

export function createYjsProvider({ socket, roomId, username, onStatus }) {
  const doc = new Y.Doc();
  const awareness = new Awareness(doc);
  let destroyed = false;

  // Re-setting the state bumps its clock, so peers accept it as new.
  const announce = () => awareness.setLocalState(awareness.getLocalState());

  const handleDocUpdate = (update, origin) => {
    // While offline, send nothing: the next sync handshake covers it.
    if (origin !== REMOTE && socket.connected) {
      socket.emit('doc:update', { roomId, update });
    }
  };

  const handleAwareness = (_changes, origin) => {
    if (origin !== 'local' || !socket.connected) return;
    const update = encodeAwarenessUpdate(awareness, [doc.clientID]);
    socket.emit('awareness:update', { roomId, update });
  };

  const sync = () => {
    const stateVector = Y.encodeStateVector(doc);
    socket.emit('doc:sync', { roomId, clientId: doc.clientID, stateVector }, (res) => {
      if (destroyed) return;
      if (!res?.ok) return onStatus(res?.error ?? 'Sync failed');

      Y.applyUpdate(doc, new Uint8Array(res.update), REMOTE);
      // Send back anything the server is missing.
      const missing = Y.encodeStateAsUpdate(doc, new Uint8Array(res.stateVector));
      socket.emit('doc:update', { roomId, update: missing });
      announce();
      onStatus('synced');
    });
  };

  const incoming = {
    'doc:update': (msg) => {
      if (msg.roomId === roomId) Y.applyUpdate(doc, new Uint8Array(msg.update), REMOTE);
    },
    'awareness:update': (msg) => {
      if (msg.roomId === roomId) {
        applyAwarenessUpdate(awareness, new Uint8Array(msg.update), REMOTE);
      }
    },
    'awareness:query': (msg) => {
      if (msg.roomId === roomId) announce();
    },
    'awareness:remove': (msg) => {
      if (msg.roomId === roomId) removeAwarenessStates(awareness, [msg.clientId], REMOTE);
    },
    connect: sync,
    disconnect: () => {
      const others = [...awareness.getStates().keys()].filter((id) => id !== doc.clientID);
      removeAwarenessStates(awareness, others, REMOTE);
      onStatus('offline');
    },
  };

  doc.on('update', handleDocUpdate);
  awareness.on('update', handleAwareness);
  Object.entries(incoming).forEach(([event, fn]) => socket.on(event, fn));

  awareness.setLocalStateField('user', { name: username });
  if (socket.connected) sync();

  return {
    doc,
    awareness,
    destroy() {
      destroyed = true;
      awareness.setLocalState(null); // tells peers to drop our cursor
      Object.entries(incoming).forEach(([event, fn]) => socket.off(event, fn));
      awareness.destroy();
      doc.destroy();
    },
  };
}