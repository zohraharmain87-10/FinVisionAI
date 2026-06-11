import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    // Load user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const isBanker = user?.role === 'banker';

  return (
    <nav className="navbar">
      <Link to={isBanker ? "/banker" : "/dashboard"} className="navbar-brand">
        💰 FinVision AI
      </Link>
      
      <div className="navbar-links">
        {!isBanker && (
          <>
            <Link
              to="/dashboard"
              className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            >
              Dashboard
            </Link>
            <Link
              to="/loan"
              className={`nav-link ${isActive('/loan') ? 'active' : ''}`}
            >
              Apply Loan
            </Link>
            <Link
              to="/advice"
              className={`nav-link ${isActive('/advice') ? 'active' : ''}`}
            >
              AI Advice
            </Link>
          </>
        )}
        {isBanker && (
          <Link
            to="/banker"
            className={`nav-link ${isActive('/banker') ? 'active' : ''}`}
          >
            Banker Dashboard
          </Link>
        )}
        <Link to="/" className="nav-link logout" onClick={() => localStorage.clear()}>
          Logout
        </Link>
      </div>
    </nav>
  );
}
