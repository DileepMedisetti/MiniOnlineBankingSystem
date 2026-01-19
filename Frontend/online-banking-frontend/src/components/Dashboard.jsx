import React, { useState, useEffect } from 'react';
import { checkBalance, transferMoney, contactPay, depositMoney, getHistory } from '../api';
import { toast } from 'react-toastify';

export default function Dashboard({ user, onLogout }) {
  const [balance, setBalance] = useState(user.balance);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('TRANSFER');
  const [loading, setLoading] = useState(false);

  // Modal State
  const [showPinModal, setShowPinModal] = useState(false);
  const [balancePin, setBalancePin] = useState('');

  const [formData, setFormData] = useState({
    receiverAccountNumber: '',
    receiverName: '',
    receiverMobile: '',
    amount: '',
    pin: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const histRes = await getHistory(user.accountNumber);
      setHistory(histRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData, senderAccountNumber: user.accountNumber };
      let msg = '';

      if (activeTab === 'TRANSFER') {
        await transferMoney(payload);
        msg = 'Transfer Successful!';
      } else if (activeTab === 'CONTACT') {
        await contactPay(payload);
        msg = 'Payment Successful!';
      } else if (activeTab === 'DEPOSIT') {
        await depositMoney(payload);
        msg = 'Deposit Successful!';
      }

      toast.success(msg);
      setFormData({ receiverAccountNumber: '', receiverName: '', receiverMobile: '', amount: '', pin: '' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Transaction Failed');
    } finally {
      setLoading(false);
    }
  };

  const openBalanceModal = () => {
    setBalancePin('');
    setShowPinModal(true);
  };

  const verifyBalancePin = async (e) => {
    e.preventDefault();
    try {
      const res = await checkBalance({ senderAccountNumber: user.accountNumber, pin: balancePin });
      setBalance(res.data.balance);
      toast.success("Balance Updated");
      setShowPinModal(false);
    } catch (err) {
      toast.error("Invalid PIN");
    }
  };

  return (
    <div className="app-container">
      {/* Topbar */}
      <div className="topbar">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{
            width: 40, height: 40, background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            borderRadius: '12px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
          }}>MB</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.5px' }}>MiniBank Enterprise</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Secure Banking Portal</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.fullName}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {user.accountNumber.slice(-4)}</div>
          </div>
          <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
            Logout
          </button>
        </div>
      </div>

      <div className="main-content" style={{ position: 'relative' }}>
        <div className="grid">
          {/* Left Column */}
          <div className="col-span-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {/* Digital Card */}
            <div className="credit-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                <div>
                  <div style={{ opacity: 0.8, fontSize: '0.85rem', fontWeight: 500 }}>Total Balance</div>
                  <div style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-1px' }}>
                    ₹{typeof balance === 'number' ? balance.toLocaleString() : '****.**'}
                  </div>
                </div>
                <div style={{ fontSize: '1.5rem' }}>💳</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '1px' }}>Account Holder</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>{user.fullName}</div>
                </div>
                <div style={{ fontSize: '0.9rem', opacity: 0.9, fontFamily: 'monospace' }}>
                  **** **** {user.accountNumber.slice(-4)}
                </div>
              </div>

              <button onClick={openBalanceModal} style={{
                position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(255,255,255,0.2)',
                border: 'none', color: 'white', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer'
              }}>🔄</button>
            </div>

            {/* Quick Actions Panel */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ background: '#f8fafc', padding: '0.5rem', display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e2e8f0' }}>
                {['TRANSFER', 'CONTACT', 'DEPOSIT'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      flex: 1, padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: 'none', fontWeight: 600, fontSize: '0.75rem',
                      background: activeTab === tab ? 'white' : 'transparent',
                      color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                      boxShadow: activeTab === tab ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                      cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div style={{ padding: '1.5rem' }}>
                <form onSubmit={handleTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {activeTab === 'TRANSFER' && (
                    <>
                      <div>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>RECIPIENT ACCOUNT</label>
                        <input className="input" placeholder="0000000000" required value={formData.receiverAccountNumber} onChange={e => setFormData({ ...formData, receiverAccountNumber: e.target.value })} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>RECIPIENT NAME</label>
                        <input className="input" placeholder="John Doe" required value={formData.receiverName} onChange={e => setFormData({ ...formData, receiverName: e.target.value })} />
                      </div>
                    </>
                  )}
                  {activeTab === 'CONTACT' && (
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>MOBILE NUMBER</label>
                      <input className="input" placeholder="9876543210" required value={formData.receiverMobile} onChange={e => setFormData({ ...formData, receiverMobile: e.target.value })} />
                    </div>
                  )}

                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>AMOUNT in ₹</label>
                    <input type="number" className="input" placeholder="0.00" required value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>SECURITY PIN</label>
                    <input type="password" className="input" maxLength={6} placeholder="******" required value={formData.pin} onChange={e => setFormData({ ...formData, pin: e.target.value })} />
                  </div>

                  <button disabled={loading} className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
                    {loading ? 'Processing Securely...' : 'Confirm Transaction'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="col-span-8">
            <div className="card" style={{ height: '100%', minHeight: '500px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Recent Activity</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your latest financial movements</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }} onClick={() => toast.info("Downloading Mini Statement...")}>
                    📄 Mini Stmt
                  </button>
                </div>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Transaction Description</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th style={{ textAlign: 'right' }}>Date / Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map(tx => {
                      const isDebit = tx.senderAccountNumber === user.accountNumber && tx.type !== 'DEPOSIT';
                      return (
                        <tr key={tx.id}>
                          <td>
                            <span className={`badge ${tx.type === 'DEPOSIT' ? 'badge-success' :
                                isDebit ? 'badge-danger' : 'badge-info'
                              }`}>
                              {tx.type.replace('_', ' ')}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 500 }}>
                              {tx.type === 'DEPOSIT' ? 'Cash Deposit at Branch/ATM' :
                                tx.type === 'TRANSFER' ? (isDebit ? `Transfer to A/C ${tx.receiverAccountNumber}` : `Received from ${tx.senderAccountNumber}`) :
                                  (isDebit ? `Payment to ${tx.receiverMobile}` : `Received from ${tx.senderAccountNumber}`)}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Transaction ID: #{tx.id}</div>
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 700, color: isDebit ? 'var(--danger)' : 'var(--success)' }}>
                            {isDebit ? '-' : '+'} ₹{tx.amount.toLocaleString()}
                          </td>
                          <td style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {new Date(tx.dateTime).toLocaleDateString()}
                            <div style={{ fontSize: '0.7rem' }}>{new Date(tx.dateTime).toLocaleTimeString()}</div>
                          </td>
                        </tr>
                      );
                    })}
                    {history.length === 0 && (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          No recent transactions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* PIN Modal Overlay */}
        {showPinModal && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
          }}>
            <div className="card" style={{ width: 300, animation: 'fadeIn 0.2s' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Security Verification</h3>
              <form onSubmit={verifyBalancePin}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>ENTER PIN</label>
                <input
                  autoFocus
                  type="password" maxLength={6} className="input" required
                  value={balancePin} onChange={e => setBalancePin(e.target.value.replace(/\D/g, ''))}
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowPinModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>View</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
