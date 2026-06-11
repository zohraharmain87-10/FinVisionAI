import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/auth/login`, {
        username: form.username,
        password: form.password
      });
      
      if (response.data.success) {
        const user = response.data.user;
        
        // Store user data in localStorage
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('user', JSON.stringify(user));
        
        // Redirect based on role
        if (user.role === 'banker') {
          navigate('/banker');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">💰</div>
          <h1 className="login-title">FinVision AI</h1>
          <p className="login-subtitle">Smart Lending & Banking</p>
        </div>

        <form onSubmit={handleLogin}>
          {error && (
            <div style={{
              background: '#fee',
              color: '#c33',
              padding: '0.75rem',
              borderRadius: '8px',
              marginBottom: '1rem',
              fontSize: '0.9rem'
            }}>
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter your username"
              value={form.username}
              onChange={e => setForm({...form, username: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <p style={{ color: '#64748b', marginBottom: '0.75rem' }}>Don't have an account?</p>
            <button
              type="button"
              onClick={() => navigate('/register')}
              style={{
                background: 'none',
                border: '2px solid #667eea',
                color: '#667eea',
                padding: '0.75rem 2rem',
                borderRadius: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#667eea';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'none';
                e.target.style.color = '#667eea';
              }}
            >
              📝 Register New Account
            </button>
          </div>
          
          <div style={{marginTop: '1.5rem', fontSize: '0.85rem', color: '#666', textAlign: 'center'}}>
            <p style={{fontWeight: '600', marginBottom: '0.5rem'}}>Demo Credentials:</p>
            <p style={{marginBottom: '0.25rem'}}><strong>Customers:</strong> admin / admin123 | demo / demo123 | user / user123</p>
            <p><strong>Bankers:</strong> banker1 / banker123 | banker2 / banker123 | manager / manager123</p>
          </div>
        </form>

        <p className="login-footer">
          Powered by Amazon Bedrock & AWS
        </p>
      </div>
    </div>
  );
}
