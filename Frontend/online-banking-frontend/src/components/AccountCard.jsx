import React from 'react'

export default function AccountCard({ acc }) {
  const isSavings = (acc.accountType || 'SAVINGS') === 'SAVINGS';
  const gradient = isSavings
    ? 'linear-gradient(135deg, #4f46e5, #0ea5e9)'
    : 'linear-gradient(135deg, #ec4899, #8b5cf6)'; // Pink/Purple for others

  return (
    <div className="card" style={{
      background: gradient,
      color: 'white',
      border: 'none',
      minWidth: '280px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative Circle */}
      <div style={{
        position: 'absolute', top: -20, right: -20, width: 100, height: 100,
        background: 'rgba(255,255,255,0.1)', borderRadius: '50%'
      }} />

      <div className="mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)' }}>
          {acc.accountType ?? 'SAVINGS'}
        </span>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <div className="text-sm" style={{ opacity: 0.8, marginBottom: '0.25rem' }}>Total Balance</div>
        <div style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1 }}>₹{acc.balance}</div>
      </div>

      <div className="text-sm" style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.9, borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '0.75rem' }}>
        <span>**** **** **** {String(acc.id).slice(-4).padStart(4, '0')}</span>
        <span style={{ fontWeight: 600 }}>{acc.user?.username ?? 'User'}</span>
      </div>
    </div>
  )
}
