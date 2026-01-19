import React, { useState } from 'react';
import { registerUser } from '../api';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function Register({ onLogin }) {
  const [formData, setFormData] = useState({ fullName: '', email: '', mobileNumber: '', pin: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.pin.length !== 6) { return toast.error('PIN must be exactly 6 digits'); }

    try {
      const { data } = await registerUser(formData);
      toast.success(`Registration Successful! Account: ${data.accountNumber}`, { autoClose: 8000 });
      onLogin(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', padding: '1rem'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Open Account</h2>
          <p style={{ color: 'var(--text-muted)' }}>Join MiniBank Enterprise today</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>FULL NAME</label>
            <input
              className="input" required
              value={formData.fullName}
              onChange={e => setFormData({ ...formData, fullName: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>EMAIL ADDRESS</label>
            <input
              type="email" className="input" required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>MOBILE NUMBER</label>
            <input
              className="input" required
              value={formData.mobileNumber}
              onChange={e => setFormData({ ...formData, mobileNumber: e.target.value.replace(/\D/g, '') })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>SET 6-DIGIT PIN</label>
            <input
              type="password" className="input" maxLength={6} required
              value={formData.pin}
              onChange={e => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.875rem', marginTop: '0.5rem' }}>Create Account</button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
