
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("fieldops_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  async function login(email, password) {

    const response = await fetch(
      "http://localhost:8081/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      }
    );

    if (!response.ok) {
      throw new Error("Invalid email or password");
    }

    const data = await response.json();

    localStorage.setItem("fieldops_token", data.token);

    const userData = {
      email: data.email,
      name: data.name,
      role: data.role
    };

    localStorage.setItem(
      "fieldops_user",
      JSON.stringify(userData)
    );

    setUser(userData);

    return userData;
  }

  function logout() {
    localStorage.removeItem("fieldops_token");
    localStorage.removeItem("fieldops_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
