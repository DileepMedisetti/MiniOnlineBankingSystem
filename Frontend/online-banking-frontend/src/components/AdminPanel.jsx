import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { getAdminDashboard, getAllUsers, toggleUserStatus } from '../api';
import { toast } from 'react-toastify';

// Sub-components defined in same file for brevity/delivery speed, but properly structured
const AdminOverview = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminDashboard().then(res => setStats(res.data)).catch(console.error);
  }, []);

  if (!stats) return <div>Loading Stats...</div>;

  const StatCard = ({ title, value, color }) => (
    <div className="card" style={{ borderLeft: `5px solid ${color}` }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>{title}</div>
      <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>{value}</div>
    </div>
  );

  return (
    <div className="grid">
      <div className="col-span-12">
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>System Overview</h2>
      </div>
      <div className="col-span-4"><StatCard title="Total Users" value={stats.totalUsers} color="var(--primary)" /></div>
      <div className="col-span-4"><StatCard title="Active Users" value={stats.activeUsers} color="var(--success)" /></div>
      <div className="col-span-4"><StatCard title="Blocked Users" value={stats.blockedUsers} color="var(--danger)" /></div>
      <div className="col-span-6"><StatCard title="Total Transactions" value={stats.totalTransactions} color="#f59e0b" /></div>
      <div className="col-span-6"><StatCard title="Funds in System" value={`₹${stats.totalSystemMoney}`} color="#0ea5e9" /></div>
    </div>
  );
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    getAllUsers().then(res => setUsers(res.data)).catch(console.error);
  };

  const handleToggle = async (id, currentStatus) => {
    const action = currentStatus === 'BLOCKED' ? 'Unblock' : 'Block';
    if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      await toggleUserStatus(id);
      toast.success("User status updated");
      loadUsers();
    } catch (err) {
      toast.error("Action Failed");
    }
  };

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>User Management</h2>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Email</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>#{u.id}</td>
                <td style={{ fontWeight: 500 }}>{u.fullName}</td>
                <td>{u.mobileNumber}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge ${u.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                    {u.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    className={`btn ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', background: u.status === 'ACTIVE' ? 'var(--danger)' : 'var(--success)', color: 'white' }}
                    onClick={() => handleToggle(u.id, u.status)}
                  >
                    {u.status === 'ACTIVE' ? 'BLOCK' : 'UNBLOCK'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function AdminPanel() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('DASHBOARD');

  const handleLogout = () => {
    localStorage.removeItem('admin_user');
    navigate('/admin/login');
  };

  return (
    <div className="app-container">
      <div className="topbar" style={{ background: '#1e293b', borderBottom: 'none' }}>
        <div style={{ color: 'white', fontWeight: 800, fontSize: '1.25rem' }}>BANK ADMIN PORTAL</div>
        <button onClick={handleLogout} className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none' }}>Logout</button>
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <div style={{ width: 250, background: '#f8fafc', padding: '2rem 1rem', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button onClick={() => setTab('DASHBOARD')} className="btn" style={{ justifyContent: 'flex-start', background: tab === 'DASHBOARD' ? '#e2e8f0' : 'transparent', color: '#334155' }}>📊 Overview</button>
          <button onClick={() => setTab('USERS')} className="btn" style={{ justifyContent: 'flex-start', background: tab === 'USERS' ? '#e2e8f0' : 'transparent', color: '#334155' }}>👥 User Management</button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '2rem', background: 'white' }}>
          {tab === 'DASHBOARD' && <AdminOverview />}
          {tab === 'USERS' && <UserManagement />}
        </div>
      </div>
    </div>
  );
}
