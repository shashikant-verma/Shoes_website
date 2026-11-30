import React from 'react';
import './MarketingManager.css';

const marketingLinks = [
  {
    section: 'coupons',
    eyebrow: 'Promotions',
    title: 'Discounts & Coupons',
    description: 'Create discount codes and manage their usage, limits, and expiry dates.',
    action: 'Manage coupons'
  },
  {
    section: 'categories',
    eyebrow: 'Merchandising',
    title: 'Product Categories',
    description: 'Feature and organize the collections customers see in your store.',
    action: 'Manage categories'
  },
  {
    section: 'analytics',
    eyebrow: 'Performance',
    title: 'Marketing Analytics',
    description: 'Review coupon usage, revenue trends, and product performance.',
    action: 'View analytics'
  }
];

function MarketingManager() {
  const navigate = section => {
    if (window.AdminNavigationHandler) {
      window.AdminNavigationHandler(section);
    }
  };

  return (
    <section className="marketing-page">
      <header className="marketing-header">
        <div>
          <h1>Marketing</h1>
          <p>Manage promotions, merchandising, and store performance from one place.</p>
        </div>
      </header>

      <div className="marketing-intro">
        <span className="marketing-intro-icon" aria-hidden="true">✦</span>
        <div>
          <strong>Make every promotion count</strong>
          <p>Choose a workspace below to build a promotion or review how your store is performing.</p>
        </div>
      </div>

      <div className="marketing-grid">
        {marketingLinks.map(link => (
          <article className="marketing-card" key={link.section}>
            <span className="marketing-eyebrow">{link.eyebrow}</span>
            <h2>{link.title}</h2>
            <p>{link.description}</p>
            <button type="button" onClick={() => navigate(link.section)}>
              {link.action}<span aria-hidden="true">→</span>
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MarketingManager;
