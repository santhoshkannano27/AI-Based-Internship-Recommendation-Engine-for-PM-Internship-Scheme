import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('internai_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('internai_token'));
  const [loading, setLoading] = useState(!!localStorage.getItem('internai_token'));

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.me();
        setUser(res.data);
        localStorage.setItem('internai_user', JSON.stringify(res.data));
      } catch {
        setUser(null);
        setToken(null);
        localStorage.removeItem('internai_token');
        localStorage.removeItem('internai_user');
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  const setSession = (authPayload) => {
    localStorage.setItem('internai_token', authPayload.token);
    localStorage.setItem('internai_user', JSON.stringify(authPayload.user));
    setToken(authPayload.token);
    setUser(authPayload.user);
  };

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    setSession(res.data);
    return res.data.user;
  };

  const register = async (formData) => {
    const res = await authApi.register(formData);
    setSession(res.data);
    return res.data.user;
  };

  const logout = async () => {
    try {
      if (token) await authApi.logout();
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem('internai_token');
    localStorage.removeItem('internai_user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (!token) return;
    const res = await authApi.me();
    setUser(res.data);
    localStorage.setItem('internai_user', JSON.stringify(res.data));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user && !!token,
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
