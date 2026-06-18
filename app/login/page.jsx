'use client';

import { useState } from 'react';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate an authentication request delay
    await new Promise((resolve) => setTimeout(resolve, 1200));
    
    if (isRegister) {
      alert(`Account created successfully for ${formData.name}!`);
    } else {
      alert(`Welcome back, ${formData.email}!`);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className={`auth-card ${isRegister ? 'show-register' : ''}`}>
        
        {/* Toggle Form Header */}
        <div className="auth-header">
          <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
          <p>{isRegister ? 'Join R.N. Agritech Services' : 'Sign in to access your dashboard'}</p>
        </div>

        {/* Form Element */}
        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <div className="auth-group">
              <label htmlFor="name">Full Name</label>
              <div className="input-wrapper">
                <i className="fas fa-user input-icon"></i>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required={isRegister}
                  placeholder="Your Name"
                />
              </div>
            </div>
          )}

          <div className="auth-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <i className="fas fa-envelope input-icon"></i>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="auth-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <i className="fas fa-lock input-icon"></i>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                placeholder="••••••••"
              />
            </div>
          </div>

          {isRegister && (
            <div className="auth-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-wrapper">
                <i className="fas fa-shield-alt input-icon"></i>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required={isRegister}
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          {!isRegister && (
            <div className="forgot-pass-wrapper">
              <a href="#forgot" className="forgot-link">Forgot Password?</a>
            </div>
          )}

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : isRegister ? (
              'Sign Up'
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Mode Switching Link */}
        <div className="auth-footer-toggle">
          <span>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          </span>
          <button 
            type="button" 
            className="toggle-mode-btn" 
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Sign In Here' : 'Register Here'}
          </button>
        </div>

      </div>
    </div>
  );
}