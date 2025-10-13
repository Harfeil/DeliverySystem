import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '@/api/axios';

interface User {
  id: number;
  email: string;
  role?: string;
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from AsyncStorage on app start
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const storedToken = await AsyncStorage.getItem('token');

        if (storedUser && storedToken) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser?.id && parsedUser?.email) {
            setUser(parsedUser);
            setToken(storedToken);
          } else {
            // Invalid data, remove it
            await AsyncStorage.removeItem('user');
            await AsyncStorage.removeItem('token');
          }
        }
      } catch (err) {
        console.error('Failed to load user', err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  // Login function
  const login = async (Email: string, Password: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { Email, Password });

      const { userId, token: newToken } = response.data;
      if (!userId || !newToken) {
        throw new Error('Invalid response from server');
      }

      const loggedUser: User = { id: userId, email: Email };
      await AsyncStorage.setItem('user', JSON.stringify(loggedUser));
      await AsyncStorage.setItem('token', newToken);

      setUser(loggedUser);
      setToken(newToken);
    } catch (err: any) {
      // Handle Unauthorized response from API
      if (err.response?.status === 401) {
        throw new Error('Invalid email or password');
      }
      throw new Error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { email, password });

      if (response.status === 200) {
        const userId = response.data.userId;
        const newUser: User = { id: userId, email };
        await AsyncStorage.setItem('user', JSON.stringify(newUser));
        setUser(newUser);
      }
    } catch (err: any) {
      if (err.response?.status === 409) {
        throw new Error('User already exists');
      }
      throw new Error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  return (
    <UserContext.Provider value={{ user, loading, token, login, register, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};
