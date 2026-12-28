import EditorPane from "./EditorPane";
import UserList from "./UserList";

export default function Room({ room, users, selfId, onLeave }) {
  return (
    <div className="room">
      <header>
        <span>Room: <strong>{room.roomId}</strong></span>
        <button onClick={onLeave}>Leave</button>
      </header>
      <div className="room-body">
        <aside>
          <h3>In this room ({users.length})</h3>
          <UserList users={users} selfId={selfId} />
        </aside>
        <main>
          <EditorPane 
            roomId={room.roomId}
            username={users.find((u) => u.socketId === selfId)?.username}
          />
        </main>
      </div>
    </div>
  );
}