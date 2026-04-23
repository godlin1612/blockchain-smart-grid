import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    }
    setLoading(false);
  }, []);

  const login = async (role, username, password) => {
    try {
      // Backend handles roles in the main login route now, but we'll stick to the logic for now
      // Actually, let's just use /api/auth/login for everything as role is in DB
      const response = await axios.post(`${API_URL}/api/auth/login`, { username, password });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        const userData = response.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return true;
      }
    } catch (error) {
      console.error("Login failed:", error.response?.data?.error || error.message);
      throw error;
    }
  };

  const register = async (username, password, role, walletAddress) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/signup`, { 
        username, 
        password, 
        role, 
        walletAddress 
      });
      return response.data;
    } catch (error) {
      console.error("Registration failed:", error.response?.data?.error || error.message);
      throw error;
    }
  };

  const updateProfile = async (username, walletAddress) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API_URL}/api/auth/profile`, { username, walletAddress }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setUser(response.data.user);
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const deleteAccount = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};
