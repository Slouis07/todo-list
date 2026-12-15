import { useAuth } from "../contexts/useAuth";
import Navigation from "./Navigation";
import Logoff from "./Logoff";

function Header() {
  const { email, isAuthenticated } = useAuth();

  return (
    <header>
      <h1>Todo List</h1>

      <Navigation />

      {isAuthenticated && (
        <div>
          <span>{email}</span>
          <Logoff />
        </div>
      )}
    </header>
  );
}

export default Header;