import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function BankerDashboard() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('pending'); // pending, all, approved, rejected
  const [loading, setLoading] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [bankerName, setBankerName] = useState('');
  const [comments, setComments] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchApplications();
    fetchStats();
    
    // Get banker name from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setBankerName(user.name || 'Banker');
  }, [filter]);

  // Auto-hide success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      let url = `${API}/loan/applications/`;
      if (filter === 'pending') {
        url += 'pending';
      } else {
        url += 'all';
      }
      
      const res = await axios.get(url);
      let apps = res.data.applications || [];
      
      // Filter based on status
      if (filter === 'approved') {
        apps = apps.filter(a => a.status === 'Approved');
      } else if (filter === 'rejected') {
        apps = apps.filter(a => a.status === 'Rejected');
      }
      
      setApplications(apps);
    } catch (err) {
      console.error('Error fetching applications:', err);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/loan/stats`);
      setStats(res.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchAIRecommendation = async (appId) => {
    setLoadingRecommendation(true);
    try {
      const res = await axios.get(`${API}/loan/applications/${appId}/ai-recommendation`);
      setAiRecommendation(res.data.recommendation);
    } catch (err) {
      // Silently handle error and show fallback recommendation
      console.log('Using fallback AI recommendation');
      setAiRecommendation({
        recommendation: "REVIEW REQUIRED",
        confidence: "Manual Review",
        strengths: ["Application requires manual review"],
        concerns: ["AI recommendation temporarily unavailable"],
        reasoning: "Unable to generate AI recommendation at this time. Please review the application manually based on the provided details and scores.",
        conditions: ["Proceed with standard manual review process"]
      });
    } finally {
      setLoadingRecommendation(false);
    }
  };

  const handleReviewClick = (app) => {
    setSelectedApp(app);
    setAiRecommendation(null);
    // Fetch AI recommendation
    fetchAIRecommendation(app.application_id);
  };

  const handleDecision = async (appId, decision) => {
    try {
      await axios.post(`${API}/loan/applications/decide`, {
        application_id: appId,
        decision: decision,
        banker_name: bankerName,
        comments: comments
      });
      
      // Close modal and refresh
      setSelectedApp(null);
      setComments('');
      setSuccessMessage(`Application ${decision.toLowerCase()} successfully!`);
      fetchApplications();
      fetchStats();
    } catch (err) {
      console.error('Error processing decision:', err);
      setSuccessMessage('Error processing decision. Please try again.');
    }
  };

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        {/* Success Message Banner */}
        {successMessage && (
          <div style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: successMessage.includes('Error') ? '#fee2e2' : '#d1fae5',
            color: successMessage.includes('Error') ? '#991b1b' : '#065f46',
            padding: '1rem 2rem',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 2000,
            fontWeight: '600',
            animation: 'slideDown 0.3s ease-out',
            border: `2px solid ${successMessage.includes('Error') ? '#ef4444' : '#10b981'}`
          }}>
            {successMessage.includes('Error') ? '❌' : '✅'} {successMessage}
          </div>
        )}

        <div className="dashboard-header">
          <h1 className="dashboard-title">Banker Dashboard</h1>
          <p className="dashboard-subtitle">Review and manage loan applications</p>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card blue">
              <div className="stat-header">
                <h3 className="stat-title">Total Applications</h3>
                <span className="stat-icon">📋</span>
              </div>
              <p className="stat-value">{stats.total_applications}</p>
            </div>

            <div className="stat-card yellow" style={{background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'}}>
              <div className="stat-header">
                <h3 className="stat-title">Pending Review</h3>
                <span className="stat-icon">⏳</span>
              </div>
              <p className="stat-value">{stats.pending}</p>
            </div>

            <div className="stat-card green">
              <div className="stat-header">
                <h3 className="stat-title">Approved</h3>
                <span className="stat-icon">✅</span>
              </div>
              <p className="stat-value">{stats.approved}</p>
              <p className="stat-status green">{stats.approval_rate}</p>
            </div>

            <div className="stat-card" style={{background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
              <div className="stat-header">
                <h3 className="stat-title">Rejected</h3>
                <span className="stat-icon">❌</span>
              </div>
              <p className="stat-value">{stats.rejected}</p>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div style={{display: 'flex', gap: '1rem', marginBottom: '1.5rem'}}>
          <button
            onClick={() => setFilter('pending')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: filter === 'pending' ? '#3b82f6' : '#e2e8f0',
              color: filter === 'pending' ? 'white' : '#64748b',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Pending ({stats?.pending || 0})
          </button>
          <button
            onClick={() => setFilter('approved')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: filter === 'approved' ? '#10b981' : '#e2e8f0',
              color: filter === 'approved' ? 'white' : '#64748b',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Approved ({stats?.approved || 0})
          </button>
          <button
            onClick={() => setFilter('rejected')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: filter === 'rejected' ? '#ef4444' : '#e2e8f0',
              color: filter === 'rejected' ? 'white' : '#64748b',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Rejected ({stats?.rejected || 0})
          </button>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: filter === 'all' ? '#8b5cf6' : '#e2e8f0',
              color: filter === 'all' ? 'white' : '#64748b',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            All ({stats?.total_applications || 0})
          </button>
        </div>

        {/* Applications List */}
        <div className="content-card">
          <h2 className="card-title">Loan Applications</h2>
          
          {loading ? (
            <p>Loading applications...</p>
          ) : applications.length === 0 ? (
            <p style={{textAlign: 'center', color: '#64748b', padding: '2rem'}}>
              No {filter} applications found
            </p>
          ) : (
            <div style={{overflowX: 'auto'}}>
              <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                  <tr style={{borderBottom: '2px solid #e2e8f0'}}>
                    <th style={{padding: '1rem', textAlign: 'left'}}>App ID</th>
                    <th style={{padding: '1rem', textAlign: 'left'}}>Customer</th>
                    <th style={{padding: '1rem', textAlign: 'left'}}>Loan Type</th>
                    <th style={{padding: '1rem', textAlign: 'right'}}>Amount</th>
                    <th style={{padding: '1rem', textAlign: 'center'}}>CIBIL</th>
                    <th style={{padding: '1rem', textAlign: 'center'}}>Eligibility</th>
                    <th style={{padding: '1rem', textAlign: 'center'}}>AI Decision</th>
                    <th style={{padding: '1rem', textAlign: 'center'}}>Status</th>
                    <th style={{padding: '1rem', textAlign: 'center'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app, i) => (
                    <tr key={i} style={{borderBottom: '1px solid #e2e8f0'}}>
                      <td style={{padding: '1rem', fontSize: '0.85rem', fontFamily: 'monospace'}}>
                        {app.application_id}
                      </td>
                      <td style={{padding: '1rem'}}>
                        <div>
                          <p style={{fontWeight: '600'}}>{app.user_name}</p>
                          <p style={{fontSize: '0.85rem', color: '#64748b'}}>{app.user_id}</p>
                        </div>
                      </td>
                      <td style={{padding: '1rem'}}>{app.loan_type}</td>
                      <td style={{padding: '1rem', textAlign: 'right', fontWeight: '600'}}>
                        ₹{app.loan_amount?.toLocaleString()}
                      </td>
                      <td style={{padding: '1rem', textAlign: 'center'}}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '12px',
                          background: app.cibil_score >= 750 ? '#d1fae5' : app.cibil_score >= 650 ? '#fef3c7' : '#fee2e2',
                          color: app.cibil_score >= 750 ? '#065f46' : app.cibil_score >= 650 ? '#92400e' : '#991b1b',
                          fontWeight: '600',
                          fontSize: '0.85rem'
                        }}>
                          {app.cibil_score}
                        </span>
                      </td>
                      <td style={{padding: '1rem', textAlign: 'center'}}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '12px',
                          background: app.eligibility_score >= 750 ? '#d1fae5' : app.eligibility_score >= 650 ? '#fef3c7' : '#fee2e2',
                          color: app.eligibility_score >= 750 ? '#065f46' : app.eligibility_score >= 650 ? '#92400e' : '#991b1b',
                          fontWeight: '600',
                          fontSize: '0.85rem'
                        }}>
                          {app.eligibility_score}
                        </span>
                      </td>
                      <td style={{padding: '1rem', textAlign: 'center'}}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '12px',
                          background: app.ai_decision === 'Eligible' ? '#d1fae5' : '#fee2e2',
                          color: app.ai_decision === 'Eligible' ? '#065f46' : '#991b1b',
                          fontWeight: '600',
                          fontSize: '0.85rem'
                        }}>
                          {app.ai_decision}
                        </span>
                      </td>
                      <td style={{padding: '1rem', textAlign: 'center'}}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '12px',
                          background: app.status === 'Approved' ? '#d1fae5' : app.status === 'Rejected' ? '#fee2e2' : '#fef3c7',
                          color: app.status === 'Approved' ? '#065f46' : app.status === 'Rejected' ? '#991b1b' : '#92400e',
                          fontWeight: '600',
                          fontSize: '0.85rem'
                        }}>
                          {app.status}
                        </span>
                      </td>
                      <td style={{padding: '1rem', textAlign: 'center'}}>
                        <button
                          onClick={() => handleReviewClick(app)}
                          style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#3b82f6',
                            color: 'white',
                            fontWeight: '600',
                            cursor: 'pointer',
                            fontSize: '0.85rem'
                          }}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Application Detail Modal */}
        {selectedApp && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '2rem'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '2rem',
              maxWidth: '800px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
                <h2>Application Details</h2>
                <button
                  onClick={() => setSelectedApp(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    color: '#64748b'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem'}}>
                <div>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Application ID</p>
                  <p style={{fontWeight: '600', fontFamily: 'monospace'}}>{selectedApp.application_id}</p>
                </div>
                <div>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Customer Name</p>
                  <p style={{fontWeight: '600'}}>{selectedApp.user_name}</p>
                </div>
                <div>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Loan Type</p>
                  <p style={{fontWeight: '600'}}>{selectedApp.loan_type}</p>
                </div>
                <div>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Loan Amount</p>
                  <p style={{fontWeight: '600'}}>₹{selectedApp.loan_amount?.toLocaleString()}</p>
                </div>
                <div>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Monthly Income</p>
                  <p style={{fontWeight: '600'}}>₹{selectedApp.monthly_income?.toLocaleString()}</p>
                </div>
                <div>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Employment</p>
                  <p style={{fontWeight: '600'}}>{selectedApp.employment_type}</p>
                </div>
              </div>

              <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem'}}>
                <div style={{textAlign: 'center', padding: '1rem', background: '#eff6ff', borderRadius: '8px'}}>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>CIBIL Score</p>
                  <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#3b82f6'}}>{selectedApp.cibil_score}</p>
                </div>
                <div style={{textAlign: 'center', padding: '1rem', background: '#f5f3ff', borderRadius: '8px'}}>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>FinVision Score</p>
                  <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#8b5cf6'}}>{selectedApp.finvision_score}</p>
                </div>
                <div style={{textAlign: 'center', padding: '1rem', background: '#f0fdf4', borderRadius: '8px'}}>
                  <p style={{fontSize: '0.85rem', color: '#64748b'}}>Eligibility Score</p>
                  <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#10b981'}}>{selectedApp.eligibility_score}</p>
                </div>
              </div>

              <div style={{padding: '1rem', background: '#f8fafc', borderRadius: '8px', marginBottom: '1.5rem'}}>
                <p style={{fontWeight: '600', marginBottom: '0.5rem'}}>Initial AI Analysis:</p>
                <p style={{fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem'}}>
                  Decision: <strong style={{color: selectedApp.ai_decision === 'Eligible' ? '#10b981' : '#ef4444'}}>
                    {selectedApp.ai_decision}
                  </strong>
                </p>
                <p style={{fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem'}}>
                  Approved Amount: <strong>₹{selectedApp.ai_approved_amount?.toLocaleString()}</strong>
                </p>
                <p style={{fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem'}}>
                  Interest Rate: <strong>{selectedApp.ai_interest_rate}</strong>
                </p>
                <p style={{fontSize: '0.9rem', color: '#64748b'}}>
                  NPA Risk: <strong>{selectedApp.npa_risk}</strong>
                </p>
              </div>

              {/* AI Recommendation for Banker */}
              {loadingRecommendation ? (
                <div style={{
                  padding: '2rem',
                  background: '#eff6ff',
                  borderRadius: '12px',
                  marginBottom: '1.5rem',
                  textAlign: 'center'
                }}>
                  <div className="loading" style={{margin: '0 auto'}}></div>
                  <p style={{marginTop: '1rem', color: '#3b82f6', fontWeight: '600'}}>
                    🤖 AI is analyzing the application...
                  </p>
                </div>
              ) : aiRecommendation && (
                <div style={{
                  padding: '1.5rem',
                  background: aiRecommendation.recommendation === 'APPROVE' ? '#d1fae5' : 
                             aiRecommendation.recommendation === 'REJECT' ? '#fee2e2' : '#fef3c7',
                  borderRadius: '12px',
                  marginBottom: '1.5rem',
                  border: `3px solid ${aiRecommendation.recommendation === 'APPROVE' ? '#10b981' : 
                                       aiRecommendation.recommendation === 'REJECT' ? '#ef4444' : '#f59e0b'}`
                }}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem'}}>
                    <span style={{fontSize: '2rem'}}>
                      {aiRecommendation.recommendation === 'APPROVE' ? '✅' : 
                       aiRecommendation.recommendation === 'REJECT' ? '❌' : '⚠️'}
                    </span>
                    <div>
                      <h3 style={{
                        fontSize: '1.5rem',
                        fontWeight: '800',
                        color: aiRecommendation.recommendation === 'APPROVE' ? '#065f46' : 
                               aiRecommendation.recommendation === 'REJECT' ? '#991b1b' : '#92400e',
                        marginBottom: '0.25rem'
                      }}>
                        AI Recommends: {aiRecommendation.recommendation}
                      </h3>
                      <p style={{
                        fontSize: '0.9rem',
                        color: aiRecommendation.recommendation === 'APPROVE' ? '#065f46' : 
                               aiRecommendation.recommendation === 'REJECT' ? '#991b1b' : '#92400e',
                        fontWeight: '600'
                      }}>
                        Confidence Level: {aiRecommendation.confidence}
                      </p>
                    </div>
                  </div>

                  <div style={{
                    background: 'white',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                  }}>
                    <p style={{fontWeight: '700', marginBottom: '0.75rem', color: '#1e293b'}}>
                      💡 AI Reasoning:
                    </p>
                    <p style={{fontSize: '0.95rem', color: '#475569', lineHeight: '1.6'}}>
                      {aiRecommendation.reasoning}
                    </p>
                  </div>

                  <div style={{
                    background: 'white',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                  }}>
                    <p style={{fontWeight: '700', marginBottom: '0.75rem', color: '#1e293b'}}>
                      ✅ Key Strengths:
                    </p>
                    <ul style={{paddingLeft: '1.5rem', margin: 0}}>
                      {aiRecommendation.strengths?.map((strength, i) => (
                        <li key={i} style={{
                          fontSize: '0.9rem',
                          color: '#065f46',
                          marginBottom: '0.5rem',
                          fontWeight: '500'
                        }}>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{
                    background: 'white',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                  }}>
                    <p style={{fontWeight: '700', marginBottom: '0.75rem', color: '#1e293b'}}>
                      ⚠️ Key Concerns:
                    </p>
                    <ul style={{paddingLeft: '1.5rem', margin: 0}}>
                      {aiRecommendation.concerns?.map((concern, i) => (
                        <li key={i} style={{
                          fontSize: '0.9rem',
                          color: '#991b1b',
                          marginBottom: '0.5rem',
                          fontWeight: '500'
                        }}>
                          {concern}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{
                    background: 'white',
                    padding: '1rem',
                    borderRadius: '8px'
                  }}>
                    <p style={{fontWeight: '700', marginBottom: '0.75rem', color: '#1e293b'}}>
                      📋 Suggested Conditions:
                    </p>
                    <ul style={{paddingLeft: '1.5rem', margin: 0}}>
                      {aiRecommendation.conditions?.map((condition, i) => (
                        <li key={i} style={{
                          fontSize: '0.9rem',
                          color: '#475569',
                          marginBottom: '0.5rem',
                          fontWeight: '500'
                        }}>
                          {condition}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div style={{marginBottom: '1.5rem'}}>
                <p style={{fontWeight: '600', marginBottom: '0.5rem'}}>AI Reasons:</p>
                <ul style={{paddingLeft: '1.5rem'}}>
                  {selectedApp.ai_reasons?.map((reason, i) => (
                    <li key={i} style={{fontSize: '0.9rem', color: '#64748b', marginBottom: '0.25rem'}}>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>

              {selectedApp.status === 'Pending' && (
                <>
                  <div style={{marginBottom: '1rem'}}>
                    <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '600'}}>
                      Banker Comments (Optional):
                    </label>
                    <textarea
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      placeholder="Add any comments or notes..."
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        minHeight: '80px',
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>

                  <div style={{display: 'flex', gap: '1rem'}}>
                    <button
                      onClick={() => handleDecision(selectedApp.application_id, 'Approved')}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#10b981',
                        color: 'white',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '1rem'
                      }}
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => handleDecision(selectedApp.application_id, 'Rejected')}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#ef4444',
                        color: 'white',
                        fontWeight: '600',
                        cursor: 'pointer',
                        fontSize: '1rem'
                      }}
                    >
                      × Reject
                    </button>
                  </div>
                </>
              )}

              {selectedApp.status !== 'Pending' && (
                <div style={{padding: '1rem', background: '#f8fafc', borderRadius: '8px'}}>
                  <p style={{fontWeight: '600', marginBottom: '0.5rem'}}>Banker Decision:</p>
                  <p style={{fontSize: '0.9rem', color: '#64748b'}}>
                    Status: <strong style={{color: selectedApp.status === 'Approved' ? '#10b981' : '#ef4444'}}>
                      {selectedApp.status}
                    </strong>
                  </p>
                  <p style={{fontSize: '0.9rem', color: '#64748b'}}>
                    Decided by: <strong>{selectedApp.banker_name}</strong>
                  </p>
                  {selectedApp.banker_comments && (
                    <p style={{fontSize: '0.9rem', color: '#64748b', marginTop: '0.5rem'}}>
                      Comments: {selectedApp.banker_comments}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
