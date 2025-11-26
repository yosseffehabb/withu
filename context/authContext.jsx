import React, { createContext, useContext, useReducer, useEffect } from "react";

const initialState = {
  user: null,
  userId: null,
  token: null,
  isAuth: false,
  error: null,
};
let test;
let test1;
function reducer(state, action) {
  switch (action.type) {
    case "login":
      return {
        ...state,
        user: action.payload.user,
        userId: action.payload.user?.id, // Extract userId from user object
        token: action.payload.token,
        isAuth: true,
        error: null,
      };
    case "logout":
      return {
        ...state,
        user: null,
        userId: null,
        token: null,
        isAuth: false,
        error: null,
      };
    case "error":
      return { ...state, error: action.payload };
    case "resetError":
      return { ...state, error: null };
    default:
      throw new Error("Unknown action type");
  }
}

const AuthContext = createContext(undefined);
const API_URL = "http://localhost:3000";

function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Initialize state from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      try {
        const user = JSON.parse(savedUser);
        dispatch({ type: "login", payload: { user, token: savedToken } });
      } catch (error) {
        // If parsing fails, clear invalid data
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
  }, []);

  // Save to localStorage whenever auth state changes
  useEffect(() => {
    if (state.isAuth && state.token && state.user) {
      localStorage.setItem("token", state.token);
      localStorage.setItem("user", JSON.stringify(state.user));
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }, [state.isAuth, state.token, state.user]);

  async function signup(email, password, name, age, gender) {
    try {
      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, age, gender }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Signup failed");
      }

      const data = await res.json();
      console.log("Signup successful:", data);

      // 👇 Don't auto-login after signup
      // Optionally: Store a flag or navigate to login page
      // localStorage.setItem("preSignupUser", JSON.stringify(data.user));
      // Navigate to login or show success message instead
    } catch (error) {
      console.error("Signup error:", error.message);
      dispatch({ type: "error", payload: error.message });
    }
  }

  async function login(email, password) {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Login failed");
      }

      const data = await res.json();
      console.log("Login successful:", data); // Log the actual response
      dispatch({
        type: "login",
        payload: { user: data.user, token: data.token },
      });
    } catch (error) {
      console.error("Login error:", error.message);
      dispatch({ type: "error", payload: error.message });
    }
  }

  function logout() {
    dispatch({ type: "logout" });
  }

  function resetError() {
    dispatch({ type: "resetError" });
  }

  // Optional: Auto-login using /me endpoint
  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${state.token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          dispatch({
            type: "login",
            payload: { user: data.user, token: state.token },
          });
        } else {
          // If token is invalid, clear auth state
          dispatch({ type: "logout" });
        }
      } catch (err) {
        console.error("Auto-login failed:", err.message);
        dispatch({ type: "logout" });
      }
    }

    if (state.token && !state.user) {
      fetchMe();
    }
  }, [state.token, state.user]);

  // Debug: Log state changes
  useEffect(() => {
    console.log("Auth state updated:", {
      isAuth: state.isAuth,
      user: state.user,
      token: state.token ? "Token exists" : "No token",
    });
  }, [state]);

  return (
    <AuthContext.Provider
      value={{ ...state, signup, login, logout, resetError, state }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}

export { AuthProvider, useAuth };
