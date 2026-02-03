import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios.js';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  async function login(email, password) {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setToken(data.token);
      setUser(data.user);
      toast.success('Logged in');
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
      return false;
    }
  }

  async function register(payload) {
    try {
      const { data } = await api.post('/auth/register', payload);
      setToken(data.token);
      setUser(data.user);
      toast.success('Registered');
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
      return false;
    }
  }

  async function logout() {
    try { await api.post('/auth/logout'); } catch {}
    setToken(null);
    setUser(null);
    toast.info('Logged out');
  }

  async function refreshMe() {
    const { data } = await api.get('/auth/me');
    setUser(data);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout, refreshMe, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}