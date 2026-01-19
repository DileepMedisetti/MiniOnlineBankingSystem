import React, { useState } from 'react'
import { transfer } from '../api'

export default function Transfer({ onSuccess }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState('')

  async function handle() {
    setMsg('')
    if (!from || !to || !amount) { setMsg('Fill all fields'); return }
    try {
      await transfer({ fromAccountId: Number(from), toAccountId: Number(to), amount: Number(amount) })
      setMsg('Transfer successful 🎉')
      setFrom(''); setTo(''); setAmount('')
      onSuccess && onSuccess()
    } catch (e) {
      const data = e?.response?.data
      setMsg(data?.message || e.message || 'Transfer failed')
    }
  }

  return (
    <div className="mt-4">
      <div className="grid grid-cols-2 mb-4">
        <div className="form-group mb-0">
          <label>From Account</label>
          <input className="input" placeholder="ID" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div className="form-group mb-0">
          <label>To Account</label>
          <input className="input" placeholder="ID" value={to} onChange={e => setTo(e.target.value)} />
        </div>
      </div>

      <div className="form-group">
        <label>Amount (₹)</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input className="input" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={handle}>Send Money</button>
        </div>
      </div>

      {msg && <div className="text-sm font-bold text-center mt-2" style={{ color: msg.includes('success') ? 'var(--success)' : 'var(--danger)' }}>{msg}</div>}
    </div>
  )
}
