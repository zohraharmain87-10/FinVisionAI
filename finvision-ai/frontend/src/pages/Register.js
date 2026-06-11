import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Account Verification, 2: Create Credentials
  const [formData, setFormData] = useState({
    account_number: '',
    pan_number: '',
    username: '',
    password: '',
    confirm_password: ''
  });
  const [accountInfo, setAccountInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const validatePAN = (pan) => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan);
  };

  const handleVerifyAccount = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.account_number || !formData.pan_number) {
      setError('Please fill all fields');
      return;
    }

    if (!validatePAN(formData.pan_number)) {
      setError('Invalid PAN format. Format: ABCDE1234F');
      return;
    }

    setLoading(true);

    try {
      // Add cache-busting timestamp and headers
      const res = await axios.post(`${API}/auth/verify-account?t=${Date.now()}`, {
        account_number: formData.account_number,
        pan_number: formData.pan_number
      }, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      if (res.data.success) {
        setAccountInfo(res.data);
        setStep(2); // Move to credentials creation
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Account verification failed');
    }

    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.username || !formData.password || !formData.confirm_password) {
      setError('Please fill all fields');
      return;
    }

    if (formData.username.length < 4) {
      setError('Username must be at least 4 characters');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API}/auth/register`, {
        account_number: formData.account_number,
        pan_number: formData.pan_number,
        username: formData.username,
        password: formData.password
      });

      if (res.data.success) {
        alert(`✅ ${res.data.message}\n\nWelcome, ${res.data.account_holder_name}!\n\nYou can now login with your credentials.`);
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    }

    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '3rem',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.5rem'
          }}>
            🏦 FinVision AI
          </h1>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
            {step === 1 ? 'Register New Account' : 'Create Login Credentials'}
          </p>
        </div>

        {/* Progress Indicator */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: step >= 1 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e2e8f0',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '700'
          }}>
            1
          </div>
          <div style={{
            width: '60px',
            height: '4px',
            background: step >= 2 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e2e8f0',
            alignSelf: 'center',
            borderRadius: '2px'
          }} />
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: step >= 2 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e2e8f0',
            color: step >= 2 ? 'white' : '#94a3b8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '700'
          }}>
            2
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: '#fee2e2',
            border: '2px solid #ef4444',
            color: '#991b1b',
            padding: '1rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            fontWeight: '600'
          }}>
            ❌ {error}
          </div>
        )}

        {/* Step 1: Account Verification */}
        {step === 1 && (
          <form onSubmit={handleVerifyAccount}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: '#1e293b'
              }}>
                Bank Account Number *
              </label>
              <input
                type="text"
                name="account_number"
                value={formData.account_number}
                onChange={handleChange}
                placeholder="ACC1001234567"
                style={{
                  width: '100%',
                  padding: '0.875rem',
                  borderRadius: '12px',
                  border: '2px solid #e2e8f0',
                  fontSize: '1rem',
                  fontFamily: 'monospace',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
                Enter your FinVision Bank account number
              </p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '600',
                color: '#1e293b'
              }}>
                PAN Card Number *
              </label>
              <input
                type="text"
                name="pan_number"
                value={formData.pan_number}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase();
                  setFormData({ ...formData, pan_number: value });
                  setError('');
                }}
                placeholder="ABCDE1234F"
                maxLength="10"
                style={{
                  width: '100%',
                  padding: '0.875rem',
                  borderRadius: '12px',
                  border: '2px solid #e2e8f0',
                  fontSize: '1rem',
                  fontFamily: 'monospace',
                  textTransform: 'uppercase',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
                Format: ABCDE1234F (5 letters + 4 digits + 1 letter)
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '1rem',
                borderRadius: '12px',
                border: 'none',
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                fontSize: '1.1rem',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
                marginBottom: '1rem'
              }}
            >
              {loading ? '🔄 Verifying...' : '✓ Verify Account'}
            </button>

            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => navigate('/login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#667eea',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                Already have an account? Login
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Create Credentials */}
        {step === 2 && accountInfo && (
          <>
            {/* Account Verified Success */}
            <div style={{
              background: '#d1fae5',
              border: '2px solid #10b981',
              color: '#065f46',
              padding: '1rem',
              borderRadius: '12px',
              marginBottom: '1.5rem',
              fontWeight: '600'
            }}>
              ✅ Account Verified Successfully!
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: '500' }}>
                Account Holder: <strong>{accountInfo.account_holder_name}</strong><br />
                Bank: {accountInfo.bank_name}<br />
                Branch: {accountInfo.branch}
              </p>
            </div>

            <form onSubmit={handleRegister}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: '600',
                  color: '#1e293b'
                }}>
                  Create Username *
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Choose a username"
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    borderRadius: '12px',
                    border: '2px solid #e2e8f0',
                    fontSize: '1rem',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
                  Minimum 4 characters
                </p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: '600',
                  color: '#1e293b'
                }}>
                  Create Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    borderRadius: '12px',
                    border: '2px solid #e2e8f0',
                    fontSize: '1rem',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
                  Minimum 6 characters
                </p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontWeight: '600',
                  color: '#1e293b'
                }}>
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    borderRadius: '12px',
                    border: '2px solid #e2e8f0',
                    fontSize: '1rem',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setAccountInfo(null);
                  }}
                  style={{
                    flex: 1,
                    padding: '1rem',
                    borderRadius: '12px',
                    border: '2px solid #667eea',
                    background: 'white',
                    color: '#667eea',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 2,
                    padding: '1rem',
                    borderRadius: '12px',
                    border: 'none',
                    background: loading ? '#94a3b8' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? '🔄 Registering...' : '✓ Complete Registration'}
                </button>
              </div>
            </form>
          </>
        )}

        {/* Sample Accounts Info */}
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#f8fafc',
          borderRadius: '12px',
          fontSize: '0.85rem',
          color: '#64748b'
        }}>
          <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>📋 Sample Test Accounts:</p>
          <p style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
            ACC1001234567 - ABCDE1234F (Rajesh Kumar)<br />
            ACC1001234568 - FGHIJ5678K (Priya Sharma)<br />
            ACC1001234569 - KLMNO9012P (Amit Patel)
          </p>
        </div>
      </div>
    </div>
  );
}
