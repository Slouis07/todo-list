import { useAuth } from "../contexts/AuthContext";

function Header() {
  const { email, isAuthenticated, logout } = useAuth();

  return (
    <header>
      <h1>Todo List</h1>

      {isAuthenticated && (
        <div>
          <span>{email}</span>
          <button type="button" onClick={logout}>
            Log Off
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;