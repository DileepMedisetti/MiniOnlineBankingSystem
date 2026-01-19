import React, { useState } from 'react';
import { adminLogin } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [pin, setPin] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const normalizedEmail = email.toLowerCase().trim();
        console.log("Sending Login Request:", { email: normalizedEmail, pin });

        try {
            await adminLogin({ email: normalizedEmail, pin });
            localStorage.setItem('adminToken', 'true');
            toast.success("Admin Access Granted");
            navigate('/admin/dashboard');
        } catch (err) {
            console.error("Login Error:", err);
            toast.error(err.response?.data?.message || err.message || "Login Failed");
        }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#0f172a'
        }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Admin Portal</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Authorized Personnel Only</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>Username</label>
                        <input className="input" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>Password</label>
                        <input type="password" className="input" value={pin} onChange={e => setPin(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ background: '#0f172a', color: 'white' }}>Login to Console</button>
                </form>
                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.8rem', borderTop: '1px solid #334155', paddingTop: '1rem' }}>
                    <Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none' }}>← Back to Customer Login</Link>
                </div>
            </div>
        </div>
    );
}
