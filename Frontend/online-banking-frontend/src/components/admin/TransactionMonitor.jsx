import React, { useState, useEffect } from 'react';
import axios from 'axios';
import api from '../../api'; // Use central API config

const TransactionMonitor = () => {
    const [transactions, setTransactions] = useState([]);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        loadTransactions();
    }, []);

    const loadTransactions = async () => {
        try {
            // Using the new endpoint returning DTOs
            const res = await axios.get('http://localhost:9090/api/admin/transactions');
            setTransactions(res.data);
        } catch (error) {
            console.error("Failed to load transactions", error);
        }
    };

    // Helper for safe date formatting
    const formatDate = (ts) => {
        if (!ts) return '-';
        return new Date(ts).toLocaleString('en-IN', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const filtered = transactions.filter(t =>
        t.sourceUserName?.toLowerCase().includes(filter.toLowerCase()) ||
        t.sourceAccountNumber?.includes(filter) ||
        t.targetAccountNumber?.includes(filter) ||
        t.id.toString().includes(filter)
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#1e293b' }}>Transaction Monitor</h1>
                    <p style={{ color: '#64748b' }}>Real-time audit log of all financial movements.</p>
                </div>
                <input
                    type="text"
                    placeholder="Search ID, Name, Account..."
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    style={{
                        padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid #cbd5e1',
                        width: '300px', fontSize: '0.95rem', outline: 'none'
                    }}
                />
            </div>

            <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ width: '80px', padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>ID</th>
                            <th style={{ width: '120px', padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Type</th>
                            <th style={{ width: '25%', padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Sender (From)</th>
                            <th style={{ width: '25%', padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Receiver (To)</th>
                            <th style={{ width: '150px', padding: '1rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Amount</th>
                            <th style={{ width: '180px', padding: '1rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Date & Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.1s', ':hover': { background: '#f8fafc' } }}>
                                <td style={{ padding: '1rem', fontWeight: 600, color: '#64748b' }}>#{t.id}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700,
                                        background: t.type === 'DEPOSIT' ? '#dcfce7' : (t.type === 'TRANSFER' ? '#e0e7ff' : '#ffedd5'),
                                        color: t.type === 'DEPOSIT' ? '#166534' : (t.type === 'TRANSFER' ? '#3730a3' : '#9a3412')
                                    }}>
                                        {t.type}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ fontWeight: 600, color: '#1e293b' }}>{t.sourceUserName}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'monospace' }}>{t.sourceAccountNumber}</div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ fontWeight: 600, color: '#1e293b' }}>{t.targetUserName}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'monospace' }}>{t.targetAccountNumber || '-'}</div>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 700, color: t.type === 'DEPOSIT' ? '#166534' : '#0f172a' }}>
                                    {t.type === 'DEPOSIT' ? '+' : '-'} ₹{t.amount?.toLocaleString()}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', color: '#64748b', fontSize: '0.85rem' }}>
                                    {formatDate(t.timestamp)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtered.length === 0 && <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No transactions found</div>}
            </div>
        </div>
    );
};

export default TransactionMonitor;
