import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(
    () => sessionStorage.getItem("email") || ""
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem("token") || ""
  );

  async function login(email, password) {
    try {
      const response = await fetch("/api/users/logon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.email || !data.csrfToken) {
        return {
          success: false,
          error:
            data.message ||
            "Authentication failed. Please check your login details.",
        };
      }

      sessionStorage.setItem("email", data.email);
      sessionStorage.setItem("token", data.csrfToken);

      setEmail(data.email);
      setToken(data.csrfToken);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message || "An error occurred while logging in.",
      };
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/users/logoff", {
        method: "POST",
        headers: {
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
      });

      if (!response.ok) {
        return {
          success: false,
          error: "Failed to log out. Please try again.",
        };
      }

      sessionStorage.removeItem("email");
      sessionStorage.removeItem("token");

      setEmail("");
      setToken("");

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.message || "An error occurred while logging out.",
      };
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
