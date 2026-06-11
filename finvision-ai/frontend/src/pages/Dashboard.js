import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import QuickEligibilityCheck from '../components/QuickEligibilityCheck';

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Load user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Welcome Back{user ? `, ${user.name}` : ''}!</h1>
          <p className="dashboard-subtitle">Here's your financial overview</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-header">
              <h3 className="stat-title">CIBIL Score</h3>
              <span className="stat-icon">🏦</span>
            </div>
            <p className="stat-value">{user?.cibil_score || 750}</p>
            <p className="stat-status blue">{user?.cibil_rating || 'Good'}</p>
            <p style={{fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem'}}>Industry Standard</p>
          </div>

          <div className="stat-card green">
            <div className="stat-header">
              <h3 className="stat-title">Eligibility Score</h3>
              <span className="stat-icon">📊</span>
            </div>
            <p className="stat-value">{user?.eligibility_score || 795}</p>
            <p className="stat-status green">{user?.eligibility_rating?.split(' - ')[0] || 'Very Good'}</p>
            <p style={{fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem'}}>Final Loan Eligibility</p>
          </div>
        </div>

        {/* Score Explanation Card */}
        <div className="content-card" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          border: '2px solid #e2e8f0',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h2 className="card-title" style={{
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            color: '#1e293b',
            fontSize: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            📚 Understanding Your Scores
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            marginTop: '1rem'
          }}>
            <div style={{
              padding: '1.5rem',
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              borderRadius: '12px',
              border: '2px solid #3b82f6'
            }}>
              <h3 style={{
                fontSize: '1.2rem', 
                fontWeight: '700', 
                color: '#1e40af', 
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                🏦 CIBIL Score
              </h3>
              <p style={{
                fontSize: '0.95rem', 
                color: '#1e293b', 
                lineHeight: '1.7',
                margin: 0
              }}>
                <strong style={{color: '#1e40af'}}>Industry Standard</strong> credit score (300-900) based on your credit history. 
                Used by all banks in India. Calculated from payment history, credit utilization, credit age, 
                credit mix, and recent inquiries.
              </p>
            </div>
            <div style={{
              padding: '1.5rem',
              background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
              borderRadius: '12px',
              border: '2px solid #10b981'
            }}>
              <h3 style={{
                fontSize: '1.2rem', 
                fontWeight: '700', 
                color: '#065f46', 
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                📊 Eligibility Score
              </h3>
              <p style={{
                fontSize: '0.95rem', 
                color: '#1e293b', 
                lineHeight: '1.7',
                margin: 0
              }}>
                <strong style={{color: '#065f46'}}>Final Loan Decision Score</strong> (300-900) that combines your CIBIL score with 
                additional factors like employment, income, and assets. This is what our AI uses to approve 
                loans and determine interest rates.
              </p>
            </div>
          </div>
        </div>

        {user?.cibil_breakdown && (
          <div className="content-card">
            <h2 className="card-title">CIBIL Score Breakdown</h2>
            <p style={{fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem'}}>Traditional credit scoring based on credit history only</p>
            <div>
              {Object.entries(user.cibil_breakdown).map(([key, value], i) => {
                const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                const percent = (value / 900) * 100;
                return (
                  <div key={i} className="spending-item">
                    <div className="spending-header">
                      <span className="spending-label">{label}</span>
                      <span className="spending-amount">{value} pts</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${percent}%`, background: '#3b82f6' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="content-card">
          <h2 className="card-title">Spending Overview</h2>
          <div>
            {[
              { label: 'Food & Dining', amount: '₹8,500', percent: 70 },
              { label: 'Transport', amount: '₹3,200', percent: 40 },
              { label: 'Shopping', amount: '₹5,800', percent: 55 },
              { label: 'Savings', amount: '₹15,000', percent: 85 },
            ].map((item, i) => (
              <div key={i} className="spending-item">
                <div className="spending-header">
                  <span className="spending-label">{item.label}</span>
                  <span className="spending-amount">{item.amount}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Eligibility Check Section */}
        <QuickEligibilityCheck user={user} />

        <div className="actions-grid">
          <Link to="/loan" className="action-card">
            <div className="action-icon">💰</div>
            <div className="action-content">
              <h3>Apply for Loan</h3>
              <p>Get instant AI decisions</p>
            </div>
          </Link>

          <Link to="/advice" className="action-card">
            <div className="action-icon">🤖</div>
            <div className="action-content">
              <h3>Financial Advice</h3>
              <p>AI-powered tips</p>
            </div>
          </Link>
        </div>
      </div>
    </>
  );
}
