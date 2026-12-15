
import { useState, useCallback } from "react";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(
    () => sessionStorage.getItem("email") || ""
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem("token") || ""
  );

  const expireSession = useCallback(() => {
    sessionStorage.removeItem("email");
    sessionStorage.removeItem("token");

    setEmail("");
    setToken("");
  }, []);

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

      if (!response.ok || !data.name || !data.csrfToken) {
        return {
          success: false,
          error:
            data.message ||
            "Authentication failed. Please check your login details.",
        };
      }

      sessionStorage.setItem("email", data.name);
      sessionStorage.setItem("token", data.csrfToken);

      setEmail(data.name);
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
    let logoutError = "";

    try {
      const response = await fetch("/api/users/logoff", {
        method: "POST",
        headers: {
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
      });

      if (!response.ok && response.status !== 401) {
        logoutError = "The server could not complete the logout.";
      }
    } catch {
      logoutError = "The server could not be reached.";
    } finally {
      // Always clear local authentication information.
      expireSession();
    }

    return {
      success: true,
      error: logoutError,
    };
  }

  const value = {
    email,
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
    expireSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

