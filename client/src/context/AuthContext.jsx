import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { AuthContext } from "./AuthContextValue";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
} from "../services/authService";

import { updateProfile } from "../services/userService";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const extractUser = (response) => {
    return (
      response?.user ||
      response?.data?.user ||
      response?.data?.data?.user ||
      null
    );
  };

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("craftoraToken");

    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);

    try {
      const response = await getCurrentUser();
      const currentUser = extractUser(response);

      if (!currentUser) {
        throw new Error("Unable to load user account.");
      }

      setUser(currentUser);
      return currentUser;
    } catch {
      logoutUser();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const token = localStorage.getItem("craftoraToken");

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        const currentUser = extractUser(response);

        if (!currentUser) {
          throw new Error("Unable to verify user account.");
        }

        if (active) {
          setUser(currentUser);
        }
      } catch {
        logoutUser();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials) => {
      setLoading(true);

      try {
        const response = await loginUser(credentials);

        const token =
          response?.token ||
          response?.data?.token ||
          response?.data?.data?.token;

        if (!token) {
          throw new Error("Authentication token not received.");
        }

        localStorage.setItem("craftoraToken", token);

        const loggedInUser = extractUser(response);

        if (loggedInUser) {
          setUser(loggedInUser);
        } else {
          await loadUser();
        }

        return response;
      } catch (error) {
        logoutUser();
        setUser(null);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadUser]
  );

  const register = useCallback(
    async (userData) => {
      const response = await registerUser(userData);
      const token = response?.token;
      const createdUser = extractUser(response);

      if (token && createdUser) {
        localStorage.setItem("craftoraToken", token);
        setUser(createdUser);
      }

      return response;
    },
    []
  );

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
    setLoading(false);
  }, []);

  const updateUserProfile = useCallback(async (profileData) => {
    const response = await updateProfile(profileData);
    const updatedUser = extractUser(response);

    if (updatedUser) {
      setUser(updatedUser);
    }

    return response;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateProfile: updateUserProfile,
      refreshUser: loadUser,
      isAuthenticated: Boolean(user),
    }),
    [user, loading, login, register, logout, updateUserProfile, loadUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
