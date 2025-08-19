// src/components/Hello.tsx

import { Link } from '@tanstack/react-router';

function Hello() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link> | <Link to="/hello">Hello</Link> | <Link to="/users">Users</Link>
      </nav>
      <h1>hello</h1>
    </div>
  );
}

export default Hello;