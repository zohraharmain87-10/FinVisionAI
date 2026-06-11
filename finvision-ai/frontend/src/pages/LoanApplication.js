import React, { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function LoanApplication() {
  const [form, setForm] = useState({
    applicant_id: 'APP001',
    applicant_name: '',
    loan_type: 'Personal',
    loan_amount: '',
    monthly_income: '',
    employment_type: 'Salaried'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    // Load user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      // Pre-fill form with user data
      setForm(prev => ({
        ...prev,
        applicant_id: parsedUser.user_id,
        applicant_name: parsedUser.name || '',
        employment_type: parsedUser.employment?.type || 'Salaried',
        monthly_income: parsedUser.employment?.monthly_income || ''
      }));
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Include user's all three scores (fetched from profile) in the request
      const applicationData = {
        ...form,
        user_name: form.applicant_name || user?.name || 'Unknown',
        cibil_score: user?.cibil_score || 750,
        finvision_score: user?.finvision_score || 820,
        eligibility_score: user?.eligibility_score || 795
      };
      
      const res = await axios.post(`${API}/loan/apply`, applicationData);
      setResult(res.data);
    } catch (err) {
      alert('Error processing application');
    }
    setLoading(false);
  };

  return (
    <>
      <Navbar />
      <div className="loan-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Loan Application</h1>
        <p className="dashboard-subtitle">Get instant AI-powered loan decisions</p>
      </div>

      {user && (
        <div className="content-card" style={{marginBottom: '1.5rem', background: '#f0f9ff'}}>
          <h3 style={{marginBottom: '1rem', color: '#1e40af'}}>Your Credit Profile (Auto-Fetched)</h3>
          
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #cbd5e1'}}>
            <div style={{textAlign: 'center', padding: '0.75rem', background: '#eff6ff', borderRadius: '8px'}}>
              <p style={{fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem'}}>CIBIL Score</p>
              <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#3b82f6'}}>{user.cibil_score}</p>
              <p style={{fontSize: '0.75rem', color: '#64748b'}}>{user.cibil_rating}</p>
            </div>
            <div style={{textAlign: 'center', padding: '0.75rem', background: '#f5f3ff', borderRadius: '8px'}}>
              <p style={{fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem'}}>FinVision Score</p>
              <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#8b5cf6'}}>{user.finvision_score}</p>
              <p style={{fontSize: '0.75rem', color: '#64748b'}}>{user.finvision_rating}</p>
            </div>
            <div style={{textAlign: 'center', padding: '0.75rem', background: '#f0fdf4', borderRadius: '8px'}}>
              <p style={{fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem'}}>Eligibility Score</p>
              <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#10b981'}}>{user.eligibility_score}</p>
              <p style={{fontSize: '0.75rem', color: '#64748b'}}>{user.eligibility_rating?.split(' - ')[0]}</p>
            </div>
          </div>
          
          <p style={{fontSize: '0.85rem', color: '#64748b', marginTop: '0.75rem', textAlign: 'center'}}>
            ℹ️ These scores are automatically fetched from your profile
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="content-card">
        <h2 className="card-title">Loan Application Form</h2>
        
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Applicant Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="Your full name"
              value={form.applicant_name}
              onChange={e => setForm({...form, applicant_name: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Loan Type</label>
            <select
              className="form-select"
              value={form.loan_type}
              onChange={e => setForm({...form, loan_type: e.target.value})}
            >
              <option>Personal</option>
              <option>Home</option>
              <option>Auto</option>
              <option>Business</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Loan Amount (₹)</label>
            <input
              type="number"
              className="form-input"
              placeholder="500000"
              value={form.loan_amount}
              onChange={e => setForm({...form, loan_amount: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Monthly Income (₹)</label>
            <input
              type="number"
              className="form-input"
              placeholder="50000"
              value={form.monthly_income}
              onChange={e => setForm({...form, monthly_income: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Employment Type</label>
            <select
              className="form-select"
              value={form.employment_type}
              onChange={e => setForm({...form, employment_type: e.target.value})}
            >
              <option>Salaried</option>
              <option>Self-employed</option>
              <option>Business Owner</option>
              <option>Freelancer</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{marginTop: '1rem', opacity: loading ? 0.5 : 1}}
        >
          {loading ? 'Processing...' : 'Apply Now'}
        </button>
      </form>

      {result && (
        <div className={`result-card ${result.decision === 'Eligible' ? 'approved' : 'rejected'}`}>
          <h2 className="result-title">
            {result.decision === 'Eligible' ? '✓ Loan Eligible!' : '❌ Not Eligible'}
          </h2>
          
          {result.application_id && (
            <div style={{
              background: '#e0f2fe',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1rem',
              border: '2px solid #0ea5e9'
            }}>
              <p style={{fontWeight: '600', color: '#0369a1', marginBottom: '0.5rem'}}>
                📋 Application Submitted Successfully!
              </p>
              <p style={{fontSize: '0.9rem', color: '#0c4a6e'}}>
                Application ID: <strong>{result.application_id}</strong>
              </p>
              <p style={{fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem'}}>
                {result.message}
              </p>
            </div>
          )}
          
          <div className="result-grid">
            <div className="result-item">
              <p>AI Decision</p>
              <p style={{fontWeight: '600', color: result.decision === 'Eligible' ? '#10b981' : '#ef4444'}}>
                {result.decision}
              </p>
            </div>
            <div className="result-item">
              <p>Approved Amount</p>
              <p>₹{result.approved_amount?.toLocaleString()}</p>
            </div>
            <div className="result-item">
              <p>Interest Rate</p>
              <p>{result.interest_rate}</p>
            </div>
            <div className="result-item">
              <p>NPA Risk</p>
              <p>{result.npa_risk}</p>
            </div>
            <div className="result-item">
              <p>Compliance</p>
              <p style={{color: result.decision === 'Eligible' ? '#48bb78' : '#f56565'}}>{result.compliance}</p>
            </div>
            <div className="result-item">
              <p>Status</p>
              <p style={{color: '#f59e0b', fontWeight: '600'}}>{result.application_status || 'Pending Review'}</p>
            </div>
          </div>
          
          <div className="result-reasons">
            <p>AI Analysis - Key Factors:</p>
            <ul>
              {result.reasons?.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          
          {result.suggestions && result.suggestions.length > 0 && (
            <div className="result-suggestions" style={{
              marginTop: '1.5rem',
              padding: '1rem',
              background: '#fff3cd',
              borderRadius: '8px',
              border: '1px solid #ffc107'
            }}>
              <p style={{fontWeight: '600', color: '#856404', marginBottom: '0.5rem'}}>
                💡 How to Improve Your Eligibility:
              </p>
              <ul style={{color: '#856404', paddingLeft: '1.5rem'}}>
                {result.suggestions.map((s, i) => (
                  <li key={i} style={{marginBottom: '0.5rem'}}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      </div>
    </>
  );
}
