import React, { createContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      // Optionally fetch user profile
      api.get('/auth/me')
        .then((res) => setUser(res.data.data))
        .catch(() => {
          setUser(null);
          setToken(null);
          localStorage.removeItem('token');
        });
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: t, user: u } = res.data.data;
      setToken(t);
      setUser(u);
      localStorage.setItem('token', t);
      setLoading(false);
      return { success: true, user: u };
    } catch (error) {
      setLoading(false);
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  const logout = () => {
    const redirectPath = user?.role === 'CUSTOMER' ? '/customer/login' : '/admin/login';
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    navigate(redirectPath);
  };

  const updateProfile = async (payload) => {
    try {
      const res = await api.put('/auth/me', payload);
      setUser(res.data.data);
      return { success: true, user: res.data.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
