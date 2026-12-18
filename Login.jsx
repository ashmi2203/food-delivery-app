import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ onLoginSuccess }) {
  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('https://food-delivery-app-l4sz.onrender.com/api/auth/login', {
        email,
        password,
        role
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      if (onLoginSuccess) {
        onLoginSuccess(res.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Try again.');
    }
  };

  return (
    <div style={{
      maxWidth: '380px',
      margin: '80px auto',
      padding: '28px',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      fontFamily: 'sans-serif',
      backgroundColor: '#ffffff',
      color: '#333'
    }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Food Delivery App</h2>

      {/* Role Switcher */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button
          type="button"
          onClick={() => { setRole('user'); setError(''); }}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 'bold',
            background: role === 'user' ? '#ff4757' : '#f1f2f6',
            color: role === 'user' ? '#fff' : '#333'
          }}
        >
          👤 User Login
        </button>
        <button
          type="button"
          onClick={() => { setRole('admin'); setError(''); }}
          style={{
            flex: 1,
            padding: '10px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 'bold',
            background: role === 'admin' ? '#2ed573' : '#f1f2f6',
            color: role === 'admin' ? '#fff' : '#333'
          }}
        >
          🛡️ Admin Login
        </button>
      </div>

      <div style={{ fontSize: '12px', background: '#f8f9fa', padding: '8px', borderRadius: '4px', marginBottom: '14px', color: '#666' }}>
        Demo Credentials:<br />
        {role === 'user' ? 'Email: user@test.com | Pass: 123456' : 'Email: admin@test.com | Pass: 123456'}
      </div>

      {error && <p style={{ color: 'red', fontSize: '13px', textAlign: 'center' }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '14px', fontWeight: 'bold' }}>Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: '100%', padding: '10px', marginTop: '4px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '14px', fontWeight: 'bold' }}>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '10px', marginTop: '4px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
          />
        </div>

        <button
          type="submit"
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '6px',
            border: 'none',
            background: role === 'admin' ? '#2ed573' : '#ff4757',
            color: '#fff',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Sign In as {role === 'admin' ? 'Admin' : 'User'}
        </button>
      </form>
    </div>
  );
}