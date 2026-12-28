import * as Y from 'yjs';

// In-memory for Stage 2. Async on purpose, so Redis can replace it in Stage 3.
const docs = new Map(); // roomId -> Y.Doc

function getDoc(roomId) {
  if (!docs.has(roomId)) docs.set(roomId, new Y.Doc());
  return docs.get(roomId);
}

export async function applyUpdate(roomId, update) {
  Y.applyUpdate(getDoc(roomId), update);
}

// Returns only what the client is missing, plus what the server has.
export async function getSyncState(roomId, clientStateVector) {
  const doc = getDoc(roomId);
  return {
    update: Y.encodeStateAsUpdate(doc, clientStateVector),
    stateVector: Y.encodeStateVector(doc),
  };
}

export async function deleteDoc(roomId) {
  docs.get(roomId)?.destroy();
  docs.delete(roomId);
}