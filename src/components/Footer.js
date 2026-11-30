import React, { useState } from 'react';
import CustomerSupportModal from './CustomerSupportModal';
import newsletterService from '../services/newsletterService';
import './Footer.css';

function Footer({ onPageChange }) {
  const currentYear = new Date().getFullYear();
  const [supportTopic, setSupportTopic] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;

    setNewsletterLoading(true);
    setNewsletterMsg('');

    try {
      const res = await newsletterService.subscribe({
        email: newsletterEmail.trim(),
        source: 'footer'
      });

      setNewsletterLoading(false);
      if (res && res.success) {
        setNewsletterSubscribed(true);
        setNewsletterMsg(res.message || 'Welcome to the SoleVibe athlete roster.');
        setTimeout(() => {
          setNewsletterEmail('');
        }, 3500);
      } else {
        setNewsletterMsg(res?.message || 'Unable to subscribe. Please try again.');
      }
    } catch (err) {
      setNewsletterLoading(false);
      setNewsletterMsg('Subscription error. Please try again later.');
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Top Section */}
        <div className="footer-top">
          <div className="footer-brand">
            <div 
              className="brand-logo" 
              onClick={() => onPageChange && onPageChange('home')}
              style={{ cursor: 'pointer' }}
            >
              <svg className="footer-crown-icon" viewBox="0 0 24 18" fill="currentColor">
                <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
              </svg>
              <span className="brand-text">SOLE</span>
              <span className="brand-subtitle">VIBE</span>
            </div>
            <p className="footer-tagline">
              Finest selected materials and carbon plate geometries engineered for superior agility and maximum ground force.
            </p>
            <div className="social-links">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-link" 
                aria-label="Facebook"
              >
                <span>f</span>
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-link" 
                aria-label="Twitter / X"
              >
                <span>𝕏</span>
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-link" 
                aria-label="Instagram"
              >
                <span>ig</span>
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-link" 
                aria-label="LinkedIn"
              >
                <span>in</span>
              </a>
            </div>
          </div>

          <div className="footer-links">
            <div className="footer-column">
              <h3 className="footer-heading">COLLECTIONS</h3>
              <ul className="footer-list">
                <li><button type="button" onClick={() => onPageChange && onPageChange('shop')} className="footer-link-btn">All Shoes</button></li>
                <li><button type="button" onClick={() => onPageChange && onPageChange('men')} className="footer-link-btn">Men</button></li>
                <li><button type="button" onClick={() => onPageChange && onPageChange('women')} className="footer-link-btn">Women</button></li>
                <li><button type="button" onClick={() => onPageChange && onPageChange('shop')} className="footer-link-btn">Limited Drop</button></li>
                <li><button type="button" onClick={() => onPageChange && onPageChange('accessories')} className="footer-link-btn">Care Kit</button></li>
              </ul>
            </div>

            <div className="footer-column">
              <h3 className="footer-heading">SUPPORT</h3>
              <ul className="footer-list">
                <li><button type="button" onClick={() => setSupportTopic('faq')} className="footer-link-btn">FAQ</button></li>
                <li><button type="button" onClick={() => setSupportTopic('shipping')} className="footer-link-btn">Shipping</button></li>
                <li><button type="button" onClick={() => setSupportTopic('returns')} className="footer-link-btn">Returns</button></li>
                <li><button type="button" onClick={() => setSupportTopic('contact')} className="footer-link-btn">Contact</button></li>
              </ul>
            </div>

            <div className="footer-column">
              <h3 className="footer-heading">HERITAGE</h3>
              <ul className="footer-list">
                <li><button type="button" onClick={() => onPageChange && onPageChange('about')} className="footer-link-btn">Our Story</button></li>
                <li><button type="button" onClick={() => setSupportTopic('faq')} className="footer-link-btn">Sustainability</button></li>
                <li><button type="button" onClick={() => setSupportTopic('faq')} className="footer-link-btn">Press</button></li>
                <li><button type="button" onClick={() => onPageChange && onPageChange('shop')} className="footer-link-btn">Ateliers</button></li>
              </ul>
            </div>

            <div className="footer-column footer-newsletter-col">
              <h3 className="footer-heading">THE INSIDER JOURNAL</h3>
              <p className="footer-newsletter-text">
                Sign up to our newsletter for private releases and atelier notes.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="newsletter-form-footer">
                <div className="newsletter-input-wrap">
                  <input 
                    type="email" 
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="newsletter-input-field" 
                    placeholder="Email address"
                    aria-label="Email address"
                    required
                    disabled={newsletterLoading}
                  />
                  <button 
                    type="submit" 
                    className="newsletter-submit-btn" 
                    aria-label="Subscribe to newsletter"
                    disabled={newsletterLoading}
                  >
                    {newsletterLoading ? '…' : '→'}
                  </button>
                </div>
                {newsletterMsg && (
                  <p className={`newsletter-success-msg ${newsletterSubscribed ? 'success' : 'error'}`}>
                    {newsletterSubscribed ? '✓ ' : '⚠ '}{newsletterMsg}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider"></div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <p className="copyright-label">
              © {currentYear} SOLE VIBE. All Rights Reserved.
            </p>
            <div className="footer-legal">
              <button type="button" onClick={() => setSupportTopic('faq')} className="footer-legal-btn">Privacy Policy</button>
              <span className="footer-dot">|</span>
              <button type="button" onClick={() => setSupportTopic('faq')} className="footer-legal-btn">Terms of Service</button>
            </div>
          </div>

          <div className="footer-bottom-right">
            <div className="payment-methods">
              <div className="payment-badges-row">
                <span className="payment-pill-tag">VISA</span>
                <span className="payment-pill-tag">MC</span>
                <span className="payment-pill-tag">AMEX</span>
                <span className="payment-pill-tag">UPI</span>
                <span className="payment-pill-tag">RAZORPAY</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      <button 
        type="button"
        className="scroll-to-top" 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
      >
        ↑
      </button>

      {/* Customer Support Modal */}
      {supportTopic && (
        <CustomerSupportModal topic={supportTopic} onClose={() => setSupportTopic(null)} />
      )}
    </footer>
  );
}

export default Footer;
