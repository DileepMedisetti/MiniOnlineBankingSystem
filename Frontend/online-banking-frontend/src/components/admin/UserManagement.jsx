import React, { useState, useEffect } from 'react';
import { getAllUsers, toggleUserStatus } from '../../api';
import { toast } from 'react-toastify';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = () => {
        getAllUsers().then(res => setUsers(res.data)).catch(console.error);
    };

    const handleActivate = async (id, currentStatus) => {
        if (currentStatus === 'ACTIVE') return; // Already active
        try {
            await toggleUserStatus(id);
            toast.success("User Activated");
            loadUsers();
        } catch (err) {
            toast.error("Action Failed");
        }
    };

    const handleDeactivate = async (id, currentStatus) => {
        if (currentStatus !== 'ACTIVE') return; // Already inactive
        // Confirm removed per user request
        try {
            await toggleUserStatus(id);
            toast.success("User Deactivated");
            loadUsers();
        } catch (err) {
            toast.error("Action Failed");
        }
    };

    const filteredUsers = users.filter(u =>
        u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.mobileNumber.includes(searchTerm)
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1e293b' }}>User Management</h1>
                    <p style={{ color: '#64748b' }}>Manage customer accounts and access levels.</p>
                </div>
                <div style={{ position: 'relative' }}>
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: '0.5rem', border: '1px solid #cbd5e1',
                            width: '300px', fontSize: '0.95rem', outline: 'none'
                        }}
                    />
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#94a3b8" style={{ position: 'absolute', left: '12px', top: '12px' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>User ID</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Account No</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Customer</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Contact Info</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Status</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(u => (
                            <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s', ':hover': { background: '#f8fafc' } }}>
                                <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#64748b' }}>#{u.id}</td>
                                <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace', fontWeight: 700, color: '#334155' }}>
                                    {u.accountNumber || 'N/A'}
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <div style={{ fontWeight: 600, color: '#1e293b' }}>{u.fullName}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Joined: {new Date(u.createdAt || new Date()).toLocaleDateString()}</div>
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <div style={{ fontSize: '0.9rem', color: '#334155' }}>{u.email}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{u.mobileNumber}</div>
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <span style={{
                                        display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                        fontSize: '0.75rem', fontWeight: 700,
                                        background: u.status === 'ACTIVE' ? '#dcfce7' : '#f1f5f9',
                                        color: u.status === 'ACTIVE' ? '#166534' : '#64748b',
                                        border: u.status === 'ACTIVE' ? '1px solid #bbf7d0' : '1px solid #e2e8f0'
                                    }}>
                                        {u.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>

                                    <button
                                        onClick={() => handleActivate(u.id, u.status)}
                                        disabled={u.status === 'ACTIVE'}
                                        style={{
                                            padding: '0.5rem 1rem', borderRadius: '0.375rem',
                                            fontSize: '0.8rem', fontWeight: 600, cursor: u.status === 'ACTIVE' ? 'not-allowed' : 'pointer',
                                            border: 'none', transition: 'all 0.2s',
                                            background: u.status === 'ACTIVE' ? '#e2e8f0' : '#10b981',
                                            color: u.status === 'ACTIVE' ? '#94a3b8' : 'white',
                                            opacity: u.status === 'ACTIVE' ? 0.6 : 1
                                        }}
                                    >
                                        Activate
                                    </button>

                                    <button
                                        onClick={() => handleDeactivate(u.id, u.status)}
                                        disabled={u.status !== 'ACTIVE'}
                                        style={{
                                            padding: '0.5rem 1rem', borderRadius: '0.375rem',
                                            fontSize: '0.8rem', fontWeight: 600, cursor: u.status !== 'ACTIVE' ? 'not-allowed' : 'pointer',
                                            border: 'none', transition: 'all 0.2s',
                                            background: u.status !== 'ACTIVE' ? '#e2e8f0' : '#ef4444',
                                            color: u.status !== 'ACTIVE' ? '#94a3b8' : 'white',
                                            opacity: u.status !== 'ACTIVE' ? 0.6 : 1
                                        }}
                                    >
                                        Deactivate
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

export default UserManagement;
