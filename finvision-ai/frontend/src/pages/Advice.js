import React, { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Advice() {
  const [question, setQuestion] = useState('');
  const [advice, setAdvice] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  const askAdvice = async () => {
    if (!question.trim()) return;
    
    // Add user question to chat history
    const userMessage = { type: 'user', text: question, timestamp: new Date() };
    setChatHistory(prev => [...prev, userMessage]);
    
    const currentQuestion = question;
    setQuestion('');
    setLoading(true);
    
    try {
      const res = await axios.post(`${API}/advice/ask`, {
        user_id: 'USER001',
        question: currentQuestion
      });
      
      // Add AI response to chat history
      const aiMessage = { type: 'ai', text: res.data.advice, timestamp: new Date() };
      setChatHistory(prev => [...prev, aiMessage]);
      setAdvice(res.data.advice);
    } catch {
      const errorMessage = { type: 'ai', text: 'Error getting advice. Please try again.', timestamp: new Date() };
      setChatHistory(prev => [...prev, errorMessage]);
    }
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      askAdvice();
    }
  };

  const suggestions = [
    { icon: '🏠', text: "Can I afford a home loan?", color: '#10b981' },
    { icon: '📈', text: "How to improve my credit score?", color: '#3b82f6' },
    { icon: '💰', text: "Best savings plan for ₹10,000/month?", color: '#f59e0b' },
    { icon: '📊', text: "Should I invest in SIP or FD?", color: '#8b5cf6' }
  ];

  return (
    <>
      <Navbar />
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '2rem 1rem',
        paddingTop: '5rem'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          {/* Header */}
          <div style={{
            textAlign: 'center',
            marginBottom: '2rem',
            animation: 'fadeInDown 0.6s ease-out'
          }}>
            <div style={{
              display: 'inline-block',
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              padding: '1rem 2rem',
              borderRadius: '50px',
              marginBottom: '1rem',
              border: '2px solid rgba(255, 255, 255, 0.3)'
            }}>
              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: '800',
                color: 'white',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <span style={{
                  fontSize: '3rem',
                  animation: 'float 3s ease-in-out infinite'
                }}>🤖</span>
                AI Financial Advisor
              </h1>
            </div>
            <p style={{
              fontSize: '1.2rem',
              color: 'rgba(255, 255, 255, 0.9)',
              fontWeight: '500'
            }}>
              Get personalized financial advice powered by advanced AI
            </p>
          </div>

          {/* Main Chat Container */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            animation: 'fadeInUp 0.6s ease-out'
          }}>
            {/* Chat Messages Area */}
            {chatHistory.length > 0 ? (
              <div style={{
                maxHeight: '500px',
                overflowY: 'auto',
                padding: '2rem',
                background: 'linear-gradient(to bottom, #f8fafc, #ffffff)'
              }}>
                {chatHistory.map((message, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                      marginBottom: '1.5rem',
                      animation: 'slideIn 0.4s ease-out'
                    }}
                  >
                    <div style={{
                      maxWidth: '75%',
                      display: 'flex',
                      gap: '1rem',
                      flexDirection: message.type === 'user' ? 'row-reverse' : 'row'
                    }}>
                      {/* Avatar */}
                      <div style={{
                        width: '45px',
                        height: '45px',
                        borderRadius: '50%',
                        background: message.type === 'user' 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                      }}>
                        {message.type === 'user' ? '👤' : '🤖'}
                      </div>
                      
                      {/* Message Bubble */}
                      <div style={{
                        background: message.type === 'user'
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'white',
                        color: message.type === 'user' ? 'white' : '#1e293b',
                        padding: '1.25rem 1.5rem',
                        borderRadius: message.type === 'user' 
                          ? '20px 20px 4px 20px'
                          : '20px 20px 20px 4px',
                        boxShadow: message.type === 'user'
                          ? '0 4px 12px rgba(102, 126, 234, 0.4)'
                          : '0 4px 12px rgba(0, 0, 0, 0.1)',
                        border: message.type === 'user' ? 'none' : '2px solid #e2e8f0',
                        lineHeight: '1.6',
                        fontSize: '1rem'
                      }}>
                        <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                          {message.text}
                        </div>
                        <div style={{
                          fontSize: '0.75rem',
                          marginTop: '0.5rem',
                          opacity: 0.7
                        }}>
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Loading indicator */}
                {loading && (
                  <div style={{
                    display: 'flex',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                    animation: 'slideIn 0.4s ease-out'
                  }}>
                    <div style={{
                      width: '45px',
                      height: '45px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem',
                      flexShrink: 0
                    }}>
                      🤖
                    </div>
                    <div style={{
                      background: 'white',
                      padding: '1.25rem 1.5rem',
                      borderRadius: '20px 20px 20px 4px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      border: '2px solid #e2e8f0'
                    }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <div className="typing-dot"></div>
                        <div className="typing-dot" style={{ animationDelay: '0.2s' }}></div>
                        <div className="typing-dot" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Welcome Screen */
              <div style={{
                padding: '3rem 2rem',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '5rem',
                  marginBottom: '1rem',
                  animation: 'float 3s ease-in-out infinite'
                }}>
                  💬
                </div>
                <h2 style={{
                  fontSize: '1.8rem',
                  fontWeight: '700',
                  color: '#1e293b',
                  marginBottom: '0.5rem'
                }}>
                  Start a Conversation
                </h2>
                <p style={{
                  fontSize: '1.1rem',
                  color: '#64748b',
                  marginBottom: '2rem'
                }}>
                  Ask me anything about loans, credit scores, investments, or financial planning
                </p>

                {/* Quick Suggestions */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '1rem',
                  marginTop: '2rem'
                }}>
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => setQuestion(s.text)}
                      style={{
                        background: 'white',
                        border: `2px solid ${s.color}20`,
                        borderRadius: '16px',
                        padding: '1.25rem',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        textAlign: 'left',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                        animation: `fadeInUp 0.6s ease-out ${i * 0.1}s both`
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = `0 8px 24px ${s.color}40`;
                        e.currentTarget.style.borderColor = s.color;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)';
                        e.currentTarget.style.borderColor = `${s.color}20`;
                      }}
                    >
                      <div style={{
                        fontSize: '2rem',
                        marginBottom: '0.5rem'
                      }}>
                        {s.icon}
                      </div>
                      <div style={{
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        color: '#1e293b'
                      }}>
                        {s.text}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area */}
            <div style={{
              padding: '1.5rem 2rem',
              background: 'linear-gradient(to top, #f8fafc, #ffffff)',
              borderTop: '2px solid #e2e8f0'
            }}>
              <div style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-end'
              }}>
                <div style={{ flex: 1 }}>
                  <textarea
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your financial question here... (Press Enter to send)"
                    rows="2"
                    style={{
                      width: '100%',
                      padding: '1rem 1.25rem',
                      borderRadius: '16px',
                      border: '2px solid #e2e8f0',
                      fontSize: '1rem',
                      fontFamily: 'inherit',
                      resize: 'none',
                      transition: 'all 0.3s ease',
                      background: 'white'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                <button
                  onClick={askAdvice}
                  disabled={loading || !question.trim()}
                  style={{
                    padding: '1rem 2rem',
                    borderRadius: '16px',
                    border: 'none',
                    background: (loading || !question.trim())
                      ? '#cbd5e1'
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: (loading || !question.trim()) ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: (loading || !question.trim())
                      ? 'none'
                      : '0 4px 12px rgba(102, 126, 234, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={(e) => {
                    if (!loading && question.trim()) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = (loading || !question.trim())
                      ? 'none'
                      : '0 4px 12px rgba(102, 126, 234, 0.4)';
                  }}
                >
                  {loading ? (
                    <>
                      <span className="spinner"></span>
                      Thinking...
                    </>
                  ) : (
                    <>
                      Send
                      <span style={{ fontSize: '1.2rem' }}>🚀</span>
                    </>
                  )}
                </button>
              </div>

              {/* Disclaimer */}
              <div style={{
                marginTop: '1rem',
                padding: '0.75rem 1rem',
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                borderRadius: '12px',
                fontSize: '0.85rem',
                color: '#92400e',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                <span>
                  This is AI-generated advice. Please consult a certified financial advisor for personalized guidance.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .typing-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #667eea;
          animation: typingDot 1.4s infinite;
        }

        @keyframes typingDot {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.7;
          }
          30% {
            transform: translateY(-10px);
            opacity: 1;
          }
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </>
  );
}
