import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(
    () => sessionStorage.getItem("email") || ""
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem("token") || ""
  );

  function login(newEmail, newToken) {
    sessionStorage.setItem("email", newEmail);
    sessionStorage.setItem("token", newToken);

    setEmail(newEmail);
    setToken(newToken);
  }

  async function logout() {
    try {
      if (token) {
        await fetch("/api/users/logoff", {
          method: "POST",
          headers: {
            "X-CSRF-TOKEN": token,
          },
          credentials: "include",
        });
      }
    } catch {
      // Clear the local session even if the logout request fails.
    } finally {
      sessionStorage.removeItem("email");
      sessionStorage.removeItem("token");

      setEmail("");
      setToken("");
    }
  }

  const value = {
    email,
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
