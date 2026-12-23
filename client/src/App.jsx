import { useRoom } from "./hooks/useRoom";
import Lobby from "./components/Lobby/Lobby";
import Room from "./components/Room/Room";

export default function App() {
  const { room, selfId, users, error, join, leave } = useRoom();

  return room ? (
    <Room room={room} users={users} selfId={selfId} onLeave={leave} />
  ) : (
    <Lobby onJoin={join} error={error} />
  );
}