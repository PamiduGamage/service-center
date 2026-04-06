import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, CheckCircle, Wrench, Shield, Clock } from 'lucide-react';

const Login = ({
  afterLoginRedirect = '/admin/dashboard',
  title = 'Welcome Back',
  subtitle = 'Sign in to access your vehicle service dashboard',
  secondaryPrompt = '',
  secondaryLinkText = '',
  secondaryLinkTo = '',
}) => {
  const { login, loading } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const res = await login(email, password);
    if (!res.success) setError(res.message || 'Login failed');
    else navigate(afterLoginRedirect);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Left Side - Login Form */}
        <div className="login-form-section">
          <div className="login-form-wrapper">
            <div className="login-header">
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#0f172a' }}>{title}</h1>
              <p style={{ color: '#64748b', fontSize: '1rem' }}>{subtitle}</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 8, color: '#334155' }}>
                  <Mail size={18} />
                  Email Address
                </label>
                <input 
                  type="email"
                  value={email} 
                  onChange={(e)=>setEmail(e.target.value)} 
                  placeholder="Enter your email"
                  className="login-input"
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 8, color: '#334155' }}>
                  <Lock size={18} />
                  Password
                </label>
                <input 
                  type="password"
                  value={password} 
                  onChange={(e)=>setPassword(e.target.value)} 
                  placeholder="Enter your password"
                  className="login-input"
                  required
                />
              </div>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              <button 
                className="login-submit-btn" 
                type="submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {secondaryPrompt && secondaryLinkText && secondaryLinkTo && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <span style={{ color: '#64748b', fontSize: '0.95rem' }}>{secondaryPrompt} </span>
                <Link
                  to={secondaryLinkTo}
                  style={{
                    color: '#0ea5e9',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  {secondaryLinkText}
                </Link>
              </div>
            )}

            <div className="login-footer">
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center' }}>
                © 2026 Prime AutoCare Pvt Ltd. All rights reserved.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Features/Info */}
        <div className="login-info-section">
          <div className="login-info-content">
            <div className="info-header">
              <div className="info-icon-wrapper">
                <Wrench size={32} strokeWidth={2.5} />
              </div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: '#fff' }}>
                Prime AutoCare Pvt Ltd.
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.05rem', lineHeight: 1.6 }}>
                Streamline your auto service operations with our comprehensive management system designed for modern service centers.
              </p>
            </div>

            <div className="features-grid">
              <div className="feature-item">
                <div className="feature-icon">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem', color: '#fff' }}>Easy Booking</h3>
                  <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem' }}>Schedule and manage service appointments effortlessly</p>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <Shield size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem', color: '#fff' }}>Secure & Reliable</h3>
                  <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem' }}>Your data is protected with enterprise-grade security</p>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <Clock size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem', color: '#fff' }}>Real-time Updates</h3>
                  <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem' }}>Track service progress and inventory in real-time</p>
                </div>
              </div>
            </div>

            <div className="stats-row">
              <div className="stat-item">
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>500+</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Vehicles Serviced</div>
              </div>
              <div className="stat-item">
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>98%</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Customer Satisfaction</div>
              </div>
              <div className="stat-item">
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>24/7</div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Support Available</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
