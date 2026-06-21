'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [formStatus, setFormStatus] = useState('idle'); // 'idle' | 'submitting' | 'success'
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus('submitting');
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.ok) {
        setFormStatus('success');
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setError(data.error || 'Failed to send message. Please try again.');
        setFormStatus('idle');
      }
    } catch (err) {
      console.error(err);
      setError('Network error. Please try again.');
      setFormStatus('idle');
    }

    // Reset status message after 3 seconds
    setTimeout(() => {
      setFormStatus('idle');
    }, 3000);
  };

  return (
    <section className="contact-section" style={{ padding: '60px 0' }}>
      <div className="container">
        {/* Section Header matches your existing theme */}
        <div className="section-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 className="section-title">Contact Us</h2>
          <div className="title-underline"></div>
          <p className="section-subtitle">Get in Touch with Our Agricultural & Landscaping Experts</p>
        </div>

        <div className="contact-grid">
          {/* Left Column: Information Blocks */}
          <div className="contact-info-panel">
            <h3>Contact Information</h3>
            <p className="panel-desc">Have a project in mind or need professional advice? Reach out to us directly.</p>

            <div className="info-meta-list">
              <div className="info-meta-item">
                <div className="info-icon">
                  <i className="fas fa-phone-alt"></i>
                </div>
                <div className="info-text">
                  <span>Call Us</span>
                  <p>+91 9422009218</p>
                  <p>+91 8087835888</p>
                </div>
              </div>

              <div className="info-meta-item">
                <div className="info-icon">
                  <i className="fas fa-envelope"></i>
                </div>
                <div className="info-text">
                  <span>Email Us</span>
                  <p>shinden53@yahoo.in</p>
                </div>
              </div>

              <div className="info-meta-item">
                <div className="info-icon">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div className="info-text">
                  <span>Our Location</span>
                  <p>Pune - 411028,</p>
                  <p>Maharashtra, India</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="contact-form-wrapper">
            <h3>Send Us a Message</h3>
            
            <form onSubmit={handleSubmit} className="modern-contact-form">
              {error && (
                <div style={{ color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="fas fa-exclamation-circle"></i>
                  {error}
                </div>
              )}
              <div className="form-row-two-col">
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="john@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="Landscape gardening inquiry, Consultation, etc."
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Tell us about your requirements..."
                ></textarea>
              </div>

              <button 
                type="submit" 
                className={`btn-submit-contact ${formStatus}`}
                disabled={formStatus === 'submitting'}
              >
                {formStatus === 'idle' && 'Send Message'}
                {formStatus === 'submitting' && 'Sending...'}
                {formStatus === 'success' && 'Message Sent! ✓'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}