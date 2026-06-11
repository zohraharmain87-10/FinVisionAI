import React, { useState } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function QuickEligibilityCheck({ user }) {
  const [form, setForm] = useState({
    loan_type: 'Personal',
    loan_amount: '',
    monthly_income: user?.employment?.monthly_income || '',
    employment_type: user?.employment?.type || 'Salaried'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null); // Clear previous result
    
    try {
      const checkData = {
        applicant_id: user?.user_id || 'GUEST',
        user_name: user?.name || 'Guest User',
        loan_type: form.loan_type,
        loan_amount: parseFloat(form.loan_amount),
        monthly_income: parseFloat(form.monthly_income),
        employment_type: form.employment_type,
        cibil_score: user?.cibil_score || 750,
        finvision_score: user?.finvision_score || 820,
        eligibility_score: user?.eligibility_score || 795
      };
      
      // Add timeout of 10 seconds
      const res = await axios.post(`${API}/loan/check-eligibility`, checkData, {
        timeout: 10000,
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      setResult(res.data);
    } catch (err) {
      console.error('Eligibility check error:', err);
      // Show user-friendly error
      setResult({
        decision: 'Error',
        reasons: ['Unable to check eligibility. Please try again.'],
        error: true
      });
    }
    
    setLoading(false);
  };

  return (
    <div className="content-card">
      <h2 className="card-title">⚡ Quick Eligibility Check</h2>
      <p style={{color: '#64748b', marginBottom: '1.5rem', fontSize: '0.9rem'}}>
        Get instant eligibility status without full application
      </p>

      <form onSubmit={handleCheck}>
        <div className="form-grid">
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
              min="10000"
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
              min="0"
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
          className="btn-primary"
          disabled={loading}
          style={{marginTop: '1rem', width: '100%'}}
        >
          {loading ? 'Checking...' : '🔍 Check Eligibility'}
        </button>
      </form>

      {result && (
        <div style={{
          marginTop: '1.5rem',
          padding: '1.5rem',
          background: result.decision === 'Eligible' ? '#d1fae5' : '#fee2e2',
          borderRadius: '12px',
          border: `3px solid ${result.decision === 'Eligible' ? '#10b981' : '#ef4444'}`
        }}>
          <h3 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: result.decision === 'Eligible' ? '#065f46' : '#991b1b',
            marginBottom: '1rem',
            textAlign: 'center'
          }}>
            {result.decision === 'Eligible' ? '✓ You are Eligible!' : '❌ Not Eligible'}
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{textAlign: 'center'}}>
              <p style={{fontSize: '0.85rem', color: '#64748b'}}>Approved Amount</p>
              <p style={{fontSize: '1.3rem', fontWeight: '700'}}>
                ₹{result.approved_amount?.toLocaleString()}
              </p>
            </div>
            <div style={{textAlign: 'center'}}>
              <p style={{fontSize: '0.85rem', color: '#64748b'}}>Interest Rate</p>
              <p style={{fontSize: '1.3rem', fontWeight: '700'}}>{result.interest_rate}</p>
            </div>
            <div style={{textAlign: 'center'}}>
              <p style={{fontSize: '0.85rem', color: '#64748b'}}>NPA Risk</p>
              <p style={{fontSize: '1.3rem', fontWeight: '700'}}>{result.npa_risk}</p>
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}>
            <p style={{fontWeight: '600', marginBottom: '0.5rem', color: '#1e293b'}}>
              AI Analysis:
            </p>
            <ul style={{paddingLeft: '1.5rem', margin: 0}}>
              {result.reasons?.map((reason, i) => (
                <li key={i} style={{marginBottom: '0.25rem', color: '#475569'}}>
                  {reason}
                </li>
              ))}
            </ul>
          </div>

          {result.suggestions && result.suggestions.length > 0 && (
            <div style={{
              background: '#fff3cd',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #ffc107'
            }}>
              <p style={{fontWeight: '600', color: '#856404', marginBottom: '0.5rem'}}>
                💡 How to Improve:
              </p>
              <ul style={{paddingLeft: '1.5rem', margin: 0, color: '#856404'}}>
                {result.suggestions.map((suggestion, i) => (
                  <li key={i} style={{marginBottom: '0.25rem'}}>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.decision === 'Eligible' && (
            <div style={{textAlign: 'center', marginTop: '1rem'}}>
              <a
                href="/loan"
                style={{
                  display: 'inline-block',
                  padding: '0.75rem 2rem',
                  background: '#10b981',
                  color: 'white',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '1rem'
                }}
              >
                → Proceed to Full Application
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
