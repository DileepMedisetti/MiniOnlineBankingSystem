import React from 'react'

export default function Topbar({ children }) {
  return (
    <div className="topbar">
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, color: 'white', fontSize: '1.2rem'
        }}>FB</div>
        <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>FunnyBank</div>
      </div>
      <div>{children}</div>
    </div>
  )
}
