import { trpc } from './trpc';

function App() {
  const { data: users, isLoading: loadingUsers, error, isError, isFetching } = trpc.getUsers.useQuery();

  // Log query status for debugging
  console.log('tRPC query status:', {
    data: users,
    isLoading: loadingUsers,
    isFetching,
    isError,
    error: error?.message,
    errorDetails: error ? JSON.stringify(error, Object.getOwnPropertyNames(error), 2) : undefined,
  });

  if (loadingUsers || isFetching) return <div>Loading users...</div>;
  if (isError) {
    console.error('tRPC render error:', error);
    return (
      <div>
        <h1>Error Loading Users</h1>
        <p>Error: {error.message}</p>
        <pre>{JSON.stringify(error, Object.getOwnPropertyNames(error), 2)}</pre>
      </div>
    );
  }

  return (
    <div>
      <h1>User List</h1>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.email || 'Unnamed'}</li>
        ))}
        {users?.length === 0 && <li>No users found</li>}
      </ul>
    </div>
  );
}

export default App;