// src/App.tsx
import { trpc } from './trpc';

function App() {
  const { data: greeting, isLoading: loadingGreeting } = trpc.hello.useQuery({ name: 'React' });
  const { data: users, isLoading: loadingUsers } = trpc.getUsers.useQuery();

  if (loadingGreeting || loadingUsers) return <div>Loading...</div>;

  return (
    <div>
      <div>{greeting?.greeting}</div>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.email || 'Unnamed'}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;