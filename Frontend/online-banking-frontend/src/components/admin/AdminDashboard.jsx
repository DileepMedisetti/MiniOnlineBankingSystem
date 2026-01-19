import React, { useState, useEffect } from 'react';
import { getAdminDashboard } from '../../api';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setLoading(true);
        setError(null);
        getAdminDashboard()
            .then(res => {
                setStats(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setError("Failed to load dashboard data.");
                setLoading(false);
            });
    };

    if (loading) return (
        <div className="p-8 text-center text-slate-500">
            <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>Loading Dashboard...</div>
        </div>
    );

    if (error) return (
        <div className="p-8 text-center" style={{ color: '#ef4444' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>{error}</div>
            <button onClick={loadData} style={{ padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: 'pointer' }}>Retry</button>
        </div>
    );

    if (!stats) return null;

    const StatCard = ({ title, value, color, icon }) => (
        <div style={{
            background: 'white', borderRadius: '0.75rem', padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0',
            display: 'flex', alignItems: 'center', gap: '1rem'
        }}>
            <div style={{
                width: '48px', height: '48px', borderRadius: '12px', background: color + '20',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: color
            }}>
                {icon}
            </div>
            <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {title}
                </div>
                <div style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1e293b', lineHeight: 1.2 }}>{value}</div>
            </div>
        </div>
    );

    return (
        <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem' }}>Dashboard Overview</h1>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>Welcome back, Admin. Here's what's happening today.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers}
                    color="#3b82f6"
                    icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                />
                <StatCard
                    title="Active Users"
                    value={stats.activeUsers}
                    color="#10b981"
                    icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
                <StatCard
                    title="Blocked Users"
                    value={stats.blockedUsers}
                    color="#ef4444"
                    icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
                <StatCard
                    title="Transactions"
                    value={stats.totalTransactions}
                    color="#f59e0b"
                    icon={<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                />
            </div>

            <div style={{ background: 'white', borderRadius: '1rem', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: '#334155' }}>System Financials</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
                    <div style={{ fontSize: '3rem', fontWeight: 800, color: '#0f172a' }}>
                        ₹{stats.totalSystemMoney?.toLocaleString('en-IN') || '0'}
                    </div>
                    <div style={{ fontSize: '1rem', color: '#64748b', fontWeight: 500 }}>Total Deposits in System</div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
