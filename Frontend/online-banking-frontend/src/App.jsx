import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import './App.css';

import AdminLogin from './components/AdminLogin';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import TransactionMonitor from './components/admin/TransactionMonitor';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('bank_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogin = (userData) => {
    localStorage.setItem('bank_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('bank_user');
    setUser(null);
  };

  const AdminAuth = ({ children }) => {
    const isAdmin = localStorage.getItem('adminToken');
    return isAdmin ? children : <Navigate to="/admin/login" />;
  };

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        {/* User Routes */}
        <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register onLogin={handleLogin} /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />

        {/* Admin Routes */}
        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin/dashboard" element={
          <AdminAuth>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminAuth>
        } />

        <Route path="/admin/users" element={
          <AdminAuth>
            <AdminLayout>
              <UserManagement />
            </AdminLayout>
          </AdminAuth>
        } />

        <Route path="/admin/transactions" element={
          <AdminAuth>
            <AdminLayout>
              <TransactionMonitor />
            </AdminLayout>
          </AdminAuth>
        } />

        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
