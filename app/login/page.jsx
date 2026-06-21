'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useToast } from '@/lib/providers';

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const { addToast } = useToast();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFieldError('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');

    if ((authMode === 'register' || authMode === 'reset') && formData.password !== formData.confirmPassword) {
      setFieldError('Passwords do not match.');
      return;
    }

    if (authMode === 'reset' && formData.password.length < 4) {
      setFieldError('Password must be at least 4 characters long.');
      return;
    }

    setLoading(true);

    try {
      let result;

      if (authMode === 'register') {
        result = await register(formData.name, formData.email, formData.password);
      } else if (authMode === 'login') {
        result = await login(formData.email, formData.password);
      } else if (authMode === 'reset') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, password: formData.password }),
        });
        result = await res.json();
      }

      if (result.ok) {
        if (authMode === 'reset') {
          addToast('🔐 Password has been reset successfully! You can now sign in.', 'success');
          setFormData({ name: '', email: '', password: '', confirmPassword: '' });
          setAuthMode('login');
        } else {
          addToast(
            authMode === 'register'
              ? `Welcome, ${result.user.name}! Your account has been created. 🌿`
              : `Welcome back, ${result.user.name}! 👋`,
            'success'
          );
          setFormData({ name: '', email: '', password: '', confirmPassword: '' });
          if (result.isAdmin) {
            localStorage.setItem('admin_token', result.token);
            localStorage.setItem('admin_user', JSON.stringify(result.user));
            router.push('/admin/dashboard');
          } else {
            router.push('/');
          }
        }
      } else {
        setFieldError(result.error || 'Something went wrong.');
        addToast(result.error || 'Authentication failed.', 'error');
      }
    } catch {
      const msg = 'Network error. Please check your connection.';
      setFieldError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className={`auth-card auth-mode-${authMode}`}>

        {/* Header */}
        <div className="auth-header">
          <h2>
            {authMode === 'register' && 'Create Account'}
            {authMode === 'login' && 'Welcome Back'}
            {authMode === 'reset' && 'Reset Password'}
          </h2>
          <p>
            {authMode === 'register' && 'Join R.N. Agritech Services'}
            {authMode === 'login' && 'Sign in to access your dashboard'}
            {authMode === 'reset' && 'Enter your registered email and choose a new password'}
          </p>
        </div>

        {/* Inline error banner */}
        {fieldError && (
          <div className="auth-error-banner" role="alert">
            <i className="fas fa-exclamation-circle" />
            <span>{fieldError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          {authMode === 'register' && (
            <div className="auth-group">
              <label htmlFor="name">Full Name</label>
              <div className="input-wrapper">
                <i className="fas fa-user input-icon" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required={authMode === 'register'}
                  placeholder="Your Name"
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          <div className="auth-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <i className="fas fa-envelope input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="auth-group">
            <label htmlFor="password">
              {authMode === 'reset' ? 'New Password' : 'Password'}
            </label>
            <div className="input-wrapper">
              <i className="fas fa-lock input-icon" />
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                placeholder="••••••••"
                autoComplete={authMode === 'register' || authMode === 'reset' ? 'new-password' : 'current-password'}
              />
            </div>
          </div>

          {(authMode === 'register' || authMode === 'reset') && (
            <div className="auth-group">
              <label htmlFor="confirmPassword">
                {authMode === 'reset' ? 'Confirm New Password' : 'Confirm Password'}
              </label>
              <div className="input-wrapper">
                <i className="fas fa-shield-alt input-icon" />
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required={authMode === 'register' || authMode === 'reset'}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
            </div>
          )}

          {authMode === 'login' && (
            <div className="forgot-pass-wrapper">
              <button
                type="button"
                className="forgot-link-btn"
                onClick={() => {
                  setAuthMode('reset');
                  setFieldError('');
                  setFormData({ name: '', email: '', password: '', confirmPassword: '' });
                }}
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? (
              <><i className="fas fa-spinner fa-spin" /> {
                authMode === 'register' ? 'Creating Account…' :
                authMode === 'login' ? 'Signing In…' : 'Resetting Password…'
              }</>
            ) : authMode === 'register' ? (
              'Sign Up'
            ) : authMode === 'login' ? (
              'Sign In'
            ) : (
              'Reset Password'
            )}
          </button>
        </form>

        {/* Toggle mode */}
        <div className="auth-footer-toggle">
          {authMode === 'reset' ? (
            <button
              type="button"
              className="toggle-mode-btn"
              onClick={() => {
                setAuthMode('login');
                setFieldError('');
                setFormData({ name: '', email: '', password: '', confirmPassword: '' });
              }}
            >
              <i className="fas fa-arrow-left" /> Back to Sign In
            </button>
          ) : (
            <>
              <span>
                {authMode === 'register' ? 'Already have an account? ' : "Don't have an account? "}
              </span>
              <button
                type="button"
                className="toggle-mode-btn"
                onClick={() => {
                  setAuthMode(authMode === 'register' ? 'login' : 'register');
                  setFieldError('');
                  setFormData({ name: '', email: '', password: '', confirmPassword: '' });
                }}
              >
                {authMode === 'register' ? 'Sign In Here' : 'Register Here'}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}