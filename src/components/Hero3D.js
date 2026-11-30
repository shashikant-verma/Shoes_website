import React, { useState } from 'react';
import './Hero3D.css';

function Hero3D({ onExplore, onOpenVideo }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleSneakerMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -(y * 14), y: x * 16 });
  };

  const handleSneakerMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section className="hero-3d" id="hero" aria-label="Featured Footwear Showcase">
      
      {/* Archival Provenance Watermark */}
      <div className="hero-archival-watermark" aria-hidden="true">
        PORTO ATELIER • EST. MMXXVI • 41.1579° N, 8.6291° W
      </div>

      {/* =========================================================================
          TOP ROW: Full-Width Title (rendered before 3-column grid)
          font-size: clamp(5rem, 11vw, 10.5rem), line-height: 0.9, Deep Burgundy #351923
          ========================================================================= */}
      <div className="hero-top-title-row" aria-hidden="true">
        <h2 className="hero-top-title">SOLE VIBE</h2>
      </div>

      {/* =========================================================================
          MAIN GRID: 3 Columns below the top of SOLE VIBE
          Left (28%), Center (44%), Right (28%)
          ========================================================================= */}
      <div className="hero-middle-grid">
        
        {/* =======================================================================
            LEFT COLUMN (28%): PREMIUM kicker, Crafted For Greatness, desc, 40px line, CTA
            ======================================================================= */}
        <div className="hero-left-editorial">
          <span className="hero-kicker-label">PREMIUM</span>
          <h1 className="hero-editorial-title">
            Crafted<br />For<br />Greatness
          </h1>
          <p className="hero-editorial-desc">
            Timeless design. Modern performance. Unmatched excellence in every step.
          </p>
          <div className="hero-editorial-line" aria-hidden="true" />
          <div className="hero-cta-group">
            <button 
              className="btn-hero-burgundy" 
              onClick={() => onExplore ? onExplore('shop') : (window.location.hash = '#products')}
              aria-label="Shop Collection"
            >
              <span>SHOP COLLECTION</span>
              <span className="btn-icon" aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        {/* =======================================================================
            CENTER COLUMN (44%): Transparent Cutout Burgundy Sneaker with 3D Tilt
            Visibly overlaps the middle of SOLE VIBE letters; no bounding box
            ======================================================================= */}
        <div 
          className="hero-center-sneaker-layer"
          onMouseMove={handleSneakerMouseMove}
          onMouseLeave={handleSneakerMouseLeave}
        >
          <div className="hero-sneaker-wrap">
            <img
              src="/images/hero-burgundy-sneaker.png"
              alt="SoleVibe Heritage Luxury Burgundy Sneaker"
              className="hero-main-sneaker-image"
              style={{
                transform: `rotate(-18deg) scale(1.15) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: tilt.x === 0 && tilt.y === 0 ? 'transform 0.5s ease-out' : 'transform 0.1s ease-out'
              }}
            />
          </div>
        </div>

        {/* =======================================================================
            RIGHT COLUMN (28%): Circular Emblem with Crown & EXCLUSIVE 01 / 500 counter
            ======================================================================= */}
        <div className="hero-right-editorial">
          {/* Circular PREMIUM QUALITY • CRAFTED FOR GREATNESS emblem */}
          <div className="hero-certified-seal" title="Premium Quality • Crafted For Greatness">
            <svg className="seal-crown-icon" viewBox="0 0 24 18" fill="currentColor">
              <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
            </svg>
            <span className="seal-label">PREMIUM QUALITY<br />CRAFTED FOR GREATNESS</span>
          </div>

          {/* Exclusive Numbering Counter */}
          <div className="hero-exclusive-box">
            <span className="exclusive-kicker">EXCLUSIVE</span>
            <div className="exclusive-number">
              01 <span className="exclusive-total">/ 500</span>
            </div>
          </div>
        </div>

      </div>

      {/* =========================================================================
          BOTTOM CURVED BURGUNDY RIBBON (Organic SVG Wave + Solid Deep Burgundy Band)
          Four Columns: 1. Crown, 2. Leaf, 3. Shield, 4. Story Mini Card
          ========================================================================= */}
      <div className="hero-bottom-ribbon-wrapper">
        
        {/* Organic SVG Wave Separator */}
        <div className="hero-wave-divider" aria-hidden="true">
          <svg viewBox="0 0 1440 90" fill="none" preserveAspectRatio="none" className="hero-wave-svg">
            <path 
              d="M0,45 C320,90 720,0 1080,45 C1260,68 1380,50 1440,40 L1440,90 L0,90 Z" 
              fill="#351923" 
            />
          </svg>
        </div>

        {/* Solid Deep Burgundy #351923 Band */}
        <div className="hero-bottom-ribbon">
          <div className="ribbon-container">
            
            {/* Column 1: Crown + Premium Materials */}
            <div className="ribbon-col-item">
              <div className="pillar-header">
                <span className="pillar-icon" aria-hidden="true">👑</span>
                <h3 className="pillar-title">PREMIUM MATERIALS</h3>
              </div>
              <p className="pillar-desc">Finest selected leather for superior quality.</p>
            </div>

            {/* Column 2: Leaf + All Day Comfort */}
            <div className="ribbon-col-item">
              <div className="pillar-header">
                <span className="pillar-icon" aria-hidden="true">🍃</span>
                <h3 className="pillar-title">ALL DAY COMFORT</h3>
              </div>
              <p className="pillar-desc">Engineered for comfort that lasts all day.</p>
            </div>

            {/* Column 3: Shield + Timeless Durability */}
            <div className="ribbon-col-item">
              <div className="pillar-header">
                <span className="pillar-icon" aria-hidden="true">🛡️</span>
                <h3 className="pillar-title">TIMELESS DURABILITY</h3>
              </div>
              <p className="pillar-desc">Built to last. Designed to stand the test of time.</p>
            </div>

            {/* Column 4: Ivory Mini Card (The Sole Vibe Story with Video Trigger) */}
            <div className="ribbon-story-col">
              <div 
                className="ribbon-story-card" 
                onClick={() => onOpenVideo ? onOpenVideo() : (onExplore ? onExplore('about') : null)}
                role="button"
                tabIndex={0}
                aria-label="Watch The Sole Vibe Story film"
              >
                <div className="story-thumb-wrap">
                  <img 
                    src="/images/hero-burgundy-sneaker.png" 
                    alt="The Sole Vibe Story craftsmanship" 
                    className="story-thumb-img"
                  />
                  <div className="story-play-badge" aria-hidden="true">▶</div>
                </div>
                <div className="story-copy">
                  <h4 className="story-title">THE SOLE VIBE STORY</h4>
                  <p className="story-desc">Watch our artisan film. 3 min.</p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </section>
  );
}

export default Hero3D;
