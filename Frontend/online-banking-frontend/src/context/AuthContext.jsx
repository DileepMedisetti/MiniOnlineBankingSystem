import { createContext, useState, useContext, useEffect } from 'react';
import { setAuthToken } from '../api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      localStorage.setItem('token', token);
      const storedUser = localStorage.getItem('fb_user_data');
      if (storedUser) setUser(JSON.parse(storedUser));
    } else {
      setAuthToken(null);
      localStorage.removeItem('token');
      localStorage.removeItem('fb_user_data');
      setUser(null);
    }
  }, [token]);

  const login = (newToken, userData) => {
    localStorage.setItem('fb_user_data', JSON.stringify(userData));
    setUser(userData);
    setToken(newToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('fb_user_data');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
