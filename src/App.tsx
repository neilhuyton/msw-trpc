import { trpc } from './trpc';

function App() {
  const { data: users, isLoading: loadingUsers, error } = trpc.getUsers.useQuery();
  console.log('tRPC query status:', {
    data: users,
    isLoading: loadingUsers,
    error: error?.message,
    errorDetails: error ? JSON.stringify(error, null, 2) : undefined,
  });

  if (loadingUsers) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.email || 'Unnamed'}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;