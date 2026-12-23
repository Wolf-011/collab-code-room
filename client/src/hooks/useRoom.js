import { useCallback, useEffect, useState } from "react";
import { socket } from "../services/socket";

export function useRoom() {
  const [room, setRoom] = useState(null); // { roomId, username }
  const [selfId, setSelfId] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const onUsers = (list) => setUsers(list);
    socket.on("room:users", onUsers);
    socket.connect();
    return () => {
      socket.off("room:users", onUsers);
      socket.disconnect();
    };
  }, []);

  const join = useCallback((roomId, username) => {
    setError("");
    socket.emit("room:join", { roomId, username }, (res) => {
      if (!res?.ok) return setError(res?.error ?? "Could not join room");
      setRoom({ roomId: res.roomId, username });
      setSelfId(res.selfId);
      setUsers(res.users);
    });
  }, []);

  const leave = useCallback(() => {
    socket.emit("room:leave");
    setRoom(null);
    setUsers([]);
  }, []);

  return { room, selfId, users, error, join, leave };
}