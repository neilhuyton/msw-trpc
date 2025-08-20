// src/components/UserList.tsx
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';
import Navigation from './Navigation';

function UserList() {
  const { isLoggedIn } = useAuthStore();
  const {
    data: users,
    isLoading: loadingUsers,
    error,
    isError,
    isFetching,
  } = trpc.getUsers.useQuery();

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
    <div className="user-list">
      <Navigation />
      <h2>User List</h2>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.email || 'Unnamed'}</li>
        ))}
        {users?.length === 0 && <li>No users found</li>}
      </ul>
    </div>
  );
}

export default UserList;