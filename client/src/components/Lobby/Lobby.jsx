import { useState } from "react";

export default function Lobby({ onJoin, error }) {
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");

  const submit = (e) => {
    e.preventDefault();
    onJoin(roomId.trim(), username.trim());
  };

  return (
    <div className="lobby">
      <h1>Collab Code Room</h1>
      <form onSubmit={submit}>
        <input
          placeholder="Your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={24}
        />
        <div className="row">
          <input
            placeholder="Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            maxLength={32}
          />
          <button type="button" onClick={() => setRoomId(crypto.randomUUID().slice(0, 8))}>
            Generate
          </button>
        </div>
        <button type="submit">Join room</button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}