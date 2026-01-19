import React, { useEffect, useState } from 'react';
import { getMyTransactions, getMyAccounts } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Transactions() {
    const { user, logout } = useAuth();
    const [data, setData] = useState({ content: [], totalPages: 0 });
    const [myAccountIds, setMyAccountIds] = useState(new Set());
    const [page, setPage] = useState(0);
    const [filter, setFilter] = useState('ALL'); // ALL, CREDIT, DEBIT

    useEffect(() => {
        load(page);
    }, [page]);

    const load = async (p) => {
        try {
            const accRes = await getMyAccounts();
            const ids = new Set((accRes.data || []).map(a => a.id));
            setMyAccountIds(ids);

            const res = await getMyTransactions(p, 10);
            setData(res.data);
        } catch (err) {
            console.error("Failed to load transactions", err);
        }
    };

    // Filter content for display
    const filteredContent = data.content.filter(t => {
        const myIds = new Set(Array.from(myAccountIds).map(String));
        const toId = String(t.toAccountId);
        const fromId = String(t.fromAccountId);
        const isCredit = myIds.has(toId);
        const isDebit = myIds.has(fromId);

        if (filter === 'CREDIT') return isCredit;
        if (filter === 'DEBIT') return isDebit;
        return true;
    });

    return (
        <div className="app-container">
            <div className="topbar">
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{
                        width: 40, height: 40, background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                        borderRadius: '12px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
                    }}>MB</div>
                    <div style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.5px' }}>Mini Online Banking</div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <a href="/dashboard" className="btn">Back to Dashboard</a>
                    <button className="btn" onClick={logout} style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Logout</button>
                </div>
            </div>

            <div className="main-content">
                <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 className="text-xl font-bold">Transaction History</h2>
                        <span className="badge badge-info text-sm">Page {page + 1} of {data.totalPages || 1}</span>
                    </div>

                    {/* Filter Buttons */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--bg-body)', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                        {['ALL', 'CREDIT', 'DEBIT'].map(type => (
                            <button
                                key={type}
                                onClick={() => setFilter(type)}
                                style={{
                                    flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: 'none', fontWeight: 600, fontSize: '0.9rem',
                                    background: filter === type ? 'white' : 'transparent',
                                    color: filter === type ? 'var(--primary)' : 'var(--text-muted)',
                                    boxShadow: filter === type ? 'var(--shadow-sm)' : 'none',
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                {type === 'ALL' ? 'All Transactions' : type === 'CREDIT' ? 'Credited (In)' : 'Debited (Out)'}
                            </button>
                        ))}
                    </div>

                    {filteredContent.length === 0 && <p className="text-muted text-center py-4">No transactions found for this filter.</p>}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {filteredContent.map(t => {
                            const myIds = new Set(Array.from(myAccountIds).map(String));
                            const toId = String(t.toAccountId);
                            const fromId = String(t.fromAccountId);
                            const isCredit = myIds.has(toId);
                            const isDebit = myIds.has(fromId);

                            let label = "TRANSFER";
                            let color = "var(--text-main)";
                            let bgColor = "#f1f5f9";
                            let sign = "";
                            let arrow = "↔";
                            let desc = "";

                            // Resolve User Details
                            const otherName = isCredit ? (t.fromUserName || 'Unknown') : (t.toUserName || 'Unknown');
                            // const otherId = isCredit ? (t.fromUserId || fromId) : (t.toUserId || toId);
                            const otherIdVal = isCredit ? (t.fromUserId || 'ID#' + fromId) : (t.toUserId || 'ID#' + toId);

                            if (isDebit && isCredit) {
                                label = "INTERNAL";
                                color = "#6366f1";
                                bgColor = "#e0e7ff";
                                sign = "";
                                arrow = "⟳";
                                desc = `Internal Transfer`; // Simplify if internal
                            } else if (isCredit) {
                                label = "CREDITED";
                                color = "var(--success)";
                                bgColor = "#dcfce7";
                                sign = "+";
                                arrow = "←";
                                desc = `Received from: ${otherName} (${otherIdVal})`;
                            } else if (isDebit) {
                                label = "DEBITED";
                                color = "var(--danger)";
                                bgColor = "#fee2e2";
                                sign = "-";
                                arrow = "→";
                                desc = `Sent to: ${otherName} (${otherIdVal})`;
                            }

                            return (
                                <div key={t.id} style={{
                                    padding: '1rem',
                                    background: 'var(--bg-body)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'grid', gridTemplateColumns: '1fr 1fr auto', alignItems: 'center', gap: '1rem'
                                }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <span style={{
                                                color: color,
                                                backgroundColor: bgColor,
                                                padding: '0.25rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em',
                                                display: 'flex', alignItems: 'center', gap: '4px'
                                            }}>
                                                <span style={{ fontSize: '1.2em', lineHeight: 0.8 }}>{arrow}</span>
                                                {label}
                                            </span>
                                            <span className="text-sm text-muted">#{t.id}</span>
                                        </div>
                                        <div className="text-sm font-medium mt-2" style={{ color: 'var(--text-main)' }}>{desc}</div>
                                        <div className="text-xs text-muted mt-1">{new Date(t.createdAt || Date.now()).toLocaleString()}</div>
                                    </div>

                                    <div></div>

                                    <div className="text-right">
                                        <div className="font-bold text-lg" style={{ color: color }}>{sign}₹{t.amount}</div>
                                        <div className="text-sm badge" style={{
                                            background: t.status === 'SUCCESS' ? 'var(--success)' : 'var(--danger)',
                                            fontSize: '0.65rem'
                                        }}>{t.status}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            disabled={page === 0}
                            onClick={() => setPage(p => p - 1)}
                            className="btn"
                        >Previous</button>
                        <button
                            disabled={page + 1 >= data.totalPages}
                            onClick={() => setPage(p => p + 1)}
                            className="btn"
                        >Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
