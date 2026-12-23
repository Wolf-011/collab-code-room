export default function UserList({ users, selfId }) {
  return (
    <ul className="user-list">
      {users.map((u) => (
        <li key={u.socketId}>
          {u.username}
          {u.socketId === selfId && " (you)"}
        </li>
      ))}
    </ul>
  );
}