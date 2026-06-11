import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import LoanApplicationNew from './pages/LoanApplicationNew';
import Advice from './pages/Advice';
import Login from './pages/Login';
import Register from './pages/Register';
import BankerDashboard from './pages/BankerDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/loan" element={<LoanApplicationNew />} />
        <Route path="/advice" element={<Advice />} />
        <Route path="/banker" element={<BankerDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
