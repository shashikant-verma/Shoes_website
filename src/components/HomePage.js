import React, { useEffect, useState, useMemo } from 'react';
import './HomePage.css';
import productService from '../services/productService';
import ProductCard from './ProductCard';
import ProductSkeleton from './ProductSkeleton';
import Hero3D from './Hero3D';

function HomePage({ 
  onPageChange, 
  onProductClick, 
  wishlist = [], 
  onToggleWishlist, 
  onQuickView,
  onAddToCart
}) {
  // State for dynamic products fetched from MongoDB
  const [allProducts, setAllProducts] = useState([]);
  const [flagshipProduct, setFlagshipProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tab state for Current Releases
  const [activeReleaseTab, setActiveReleaseTab] = useState('all');

  // Interactive Flagship Hotspot & Colorway state
  const [activeHotspot, setActiveHotspot] = useState(1);
  const [activeColorway, setActiveColorway] = useState('burgundy');
  const [selectedFlagshipSize, setSelectedFlagshipSize] = useState('8');
  const [flagshipAdded, setFlagshipAdded] = useState(false);
  const [flagshipTilt, setFlagshipTilt] = useState({ x: 0, y: 0 });

  // Video modal state
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);

  // Live ticking countdown timer for Vault Drop
  const [timeLeft, setTimeLeft] = useState(3 * 86400 + 14 * 3600 + 22 * 60 + 45); // ~3 days, 14 hours

  // Atelier Shoe Finder Quiz state
  const [quizStep, setQuizStep] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState({
    movement: 'street',
    cushioning: 'nitrogen',
    fit: 'standard'
  });
  const [quizResultReady, setQuizResultReady] = useState(false);

  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const countdown = useMemo(() => {
    const days = Math.floor(timeLeft / 86400);
    const hours = Math.floor((timeLeft % 86400) / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;
    return { days, hours, minutes, seconds };
  }, [timeLeft]);

  // Load catalog data from MongoDB
  useEffect(() => {
    let isMounted = true;

    const loadCatalogData = async () => {
      try {
        const [res, flagshipRes] = await Promise.all([
          productService.getProducts({ status: 'active', limit: 16 }),
          productService.getProducts({ status: 'active', search: 'Alpha', limit: 100 })
        ]);

        if (isMounted) {
          const list = (res?.data?.data || []).map(p => ({ ...p, id: p._id || p.id }));
          setAllProducts(list);
          const listedFlagship = (flagshipRes?.data?.data || [])
            .find(p => (p.name || '').toLowerCase().includes('alpha'));
          setFlagshipProduct(listedFlagship || null);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading homepage catalog data:', err);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCatalogData();
    window.addEventListener('focus', loadCatalogData);
    return () => {
      isMounted = false;
      window.removeEventListener('focus', loadCatalogData);
    };
  }, []);

  // Handle ESC key for video modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showVideoModal) {
        setShowVideoModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showVideoModal]);

  const handleProductCardClick = (product) => {
    if (onProductClick) {
      onProductClick(product);
    } else {
      window.dispatchEvent(new CustomEvent('openProductDetail', { detail: product }));
    }
  };

  const handleDisciplineKeyDown = (page, e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPageChange(page);
    }
  };

  // Flagship tilt handler
  const handleFlagshipMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setFlagshipTilt({ x: -(y * 12), y: x * 14 });
  };

  const handleFlagshipMouseLeave = () => {
    setFlagshipTilt({ x: 0, y: 0 });
  };

  // Filter products for Current Releases tab
  const displayedReleases = useMemo(() => {
    if (!allProducts.length) return [];
    if (activeReleaseTab === 'all') {
      return allProducts.slice(0, 4);
    }
    if (activeReleaseTab === 'court') {
      const filtered = allProducts.filter(p => 
        (p.category || '').toLowerCase().includes('men') || 
        (p.category || '').toLowerCase().includes('court') ||
        (p.name || '').toLowerCase().includes('court')
      );
      return (filtered.length >= 4 ? filtered : allProducts).slice(0, 4);
    }
    if (activeReleaseTab === 'performance') {
      const filtered = allProducts.filter(p => 
        (p.category || '').toLowerCase().includes('running') || 
        (p.category || '').toLowerCase().includes('training') ||
        (p.name || '').toLowerCase().includes('flow') ||
        (p.name || '').toLowerCase().includes('pace')
      );
      return (filtered.length >= 4 ? filtered : allProducts).slice(0, 4);
    }
    if (activeReleaseTab === 'limited') {
      const filtered = allProducts.filter(p => p.badge || p.isNew || p.discount > 0);
      return (filtered.length >= 4 ? filtered : allProducts).slice(0, 4);
    }
    return allProducts.slice(0, 4);
  }, [allProducts, activeReleaseTab]);

  // Flagship colorways
  const colorways = [
    { 
      id: 'burgundy', 
      label: 'Deep Burgundy', 
      desc: 'Tuscan Full-Grain Calfskin',
      color: '#351923', 
      img: '/images/hero-burgundy-sneaker.png' 
    },
    { 
      id: 'pecan', 
      label: 'Pecan Saddle Tan', 
      desc: 'Burnished Pull-Up Leather',
      color: '#6B3E2E', 
      img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80' 
    },
    { 
      id: 'ivory', 
      label: 'Chalk Ivory', 
      desc: 'Micro-Perforated Nubuck',
      color: '#F4EFEA', 
      border: '#D8C8B8', 
      img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80' 
    },
    { 
      id: 'obsidian', 
      label: 'Obsidian Noir', 
      desc: 'Matte Triple Black Calf',
      color: '#1A1A1A', 
      img: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80' 
    }
  ];

  const currentColorway = colorways.find(c => c.id === activeColorway) || colorways[0];

  // Flagship sneaker hotspot details
  const flagshipHotspots = [
    {
      id: 1,
      part: 'UPPER ARCHITECTURE',
      title: 'Full-Grain Tuscan Calfskin',
      desc: 'Hand-selected 1.4mm Italian calfskin burnished with organic oils to achieve a rich, living patina that softens and contours to your foot.',
      x: '38%',
      y: '30%'
    },
    {
      id: 2,
      part: 'INTERIOR ERGONOMICS',
      title: 'Anatomical Memory Footbed',
      desc: 'Triple-density OrthoLite® memory foam lined with glove-soft perforated calf leather, engineered to eliminate arch fatigue and pressure peaks.',
      x: '54%',
      y: '48%'
    },
    {
      id: 3,
      part: 'MIDSOLE DAMPING',
      title: 'Supercritical Nitrogen Foam',
      desc: 'Foam infused under 180 bar pressure providing 68% responsive energy return with zero permanent compression or pack-down.',
      x: '64%',
      y: '68%'
    },
    {
      id: 4,
      part: 'OUTSOLE & TORSION',
      title: 'Carbon-Composite Stability Web',
      desc: 'Embedded full-length bi-axial carbon plate paired with custom chevron rubber tread for effortless propulsion and balanced ground contact.',
      x: '24%',
      y: '78%'
    }
  ];

  const currentHotspot = flagshipHotspots.find(h => h.id === activeHotspot) || flagshipHotspots[0];
  const flagshipSizes = Array.isArray(flagshipProduct?.sizes) ? flagshipProduct.sizes : [];

  const handleFlagshipAddToCart = () => {
    if (!flagshipProduct || Number(flagshipProduct.stock) <= 0) {
      if (onPageChange) onPageChange('products');
      return;
    }

    if (onAddToCart && flagshipProduct) {
      onAddToCart({
        ...flagshipProduct,
        size: selectedFlagshipSize,
        quantity: 1
      });
      setFlagshipAdded(true);
      setTimeout(() => setFlagshipAdded(false), 2400);
    }
  };

  // Atelier Quiz questions & logic
  const handleQuizAnswer = (field, value) => {
    setQuizAnswers(prev => ({ ...prev, [field]: value }));
    if (quizStep < 3) {
      setQuizStep(prev => prev + 1);
    } else {
      setQuizResultReady(true);
    }
  };

  const matchedShoe = useMemo(() => {
    if (quizAnswers.movement === 'marathon') {
      return {
        name: 'SoleVibe Road Strider Pro',
        tag: 'MARATHON & CADENCE',
        drop: '6mm Drop',
        price: '₹13,999',
        score: '98%',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
        reason: 'Supercritical nitrogen midsole and carbon plate engineered for repetitive long-distance forward propulsion.'
      };
    }
    if (quizAnswers.movement === 'trail') {
      return {
        name: 'SoleVibe Trail Archive High-Lug',
        tag: 'ALL-TERRAIN EXPLORATION',
        drop: '8mm Drop',
        price: '₹14,499',
        score: '96%',
        image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&q=80',
        reason: 'Recessed rock plate with 5mm directional lugs and water-shedding gusseted tongue for multi-surface stability.'
      };
    }
    return {
      name: 'SoleVibe Alpha-1 Carbon (Burgundy)',
      tag: 'DAILY URBAN LUXURY',
      drop: '4mm Drop',
      price: '₹14,999',
      score: '99%',
      image: '/images/hero-burgundy-sneaker.png',
      reason: 'Bespoke Tuscan calfskin upper and ergonomic OrthoLite memory footbed designed for 12+ hour all-day comfort.'
    };
  }, [quizAnswers]);

  // Press Accolades
  const pressQuotes = [
    {
      publication: 'HYPEBEAST',
      quote: '“The pinnacle of luxury streetwear footwear. SoleVibe merges bespoke Portuguese cobbler tradition with cutting-edge carbon architecture.”',
      tag: 'EDITORIAL REVIEW'
    },
    {
      publication: 'GQ STYLE',
      quote: '“Craftsmanship that rivals Savile Row, cushioning built for the marathon. A masterclass in modern footwear silhouette and comfort.”',
      tag: 'FOOTWEAR OF THE YEAR'
    },
    {
      publication: 'HIGHSNOBIETY',
      quote: '“SoleVibe has redefined the luxury court sneaker with its rich burgundy tones and uncompromising anatomical excellence.”',
      tag: 'BRAND SPOTLIGHT'
    }
  ];

  // Verified Collector Reviews
  const collectorReviews = [
    {
      author: 'Julian V.',
      city: 'Milan',
      shoe: 'SoleVibe Alpha-1 Carbon',
      rating: 5,
      title: 'Absolute perfection in hand and on foot',
      review: 'The leather aroma upon unboxing immediately reveals the level of Italian tanning. Walking 12 hours across Florence without foot fatigue is simply remarkable.',
      verified: 'Verified Collector'
    },
    {
      author: 'Elena R.',
      city: 'Zurich',
      shoe: 'Heritage Court 88 (Burgundy)',
      rating: 5,
      title: 'Subtle luxury that commands attention',
      review: 'Minimalist branding, sublime strobel stitching, and the deep wine hue pairs effortlessly with relaxed wool trousers or raw denim. Exceptional piece.',
      verified: 'Verified Collector'
    },
    {
      author: 'Kenji T.',
      city: 'Tokyo',
      shoe: 'Road Running Strider Pro',
      rating: 5,
      title: 'Unmatched energy return and balance',
      review: 'The carbon plate provides crisp forward roll while the glove-leather heel collar prevents heel slip. The finest shoe in my daily rotation.',
      verified: 'Verified Collector'
    }
  ];

  // The Insider Journal stories (100% Footwear & Shoemaking Focus)
  const journalStories = [
    {
      id: 1,
      tag: 'MATERIALITY & ATELIER',
      readTime: '4 MIN READ',
      title: 'The 14-Day Vegetable Tanning Process in Tuscany',
      summary: 'Inside our third-generation family tannery in Santa Croce sull’Arno, where natural chestnut extracts create our signature deep burgundy luster.',
      image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&q=80'
    },
    {
      id: 2,
      tag: 'BIOMECHANICS',
      readTime: '6 MIN READ',
      title: 'Carbon Geometry: How Footwear Architecture Changed the Stride',
      summary: 'Exploring how bi-axial carbon torsion plates reduce metatarsal strain and convert natural heel strike into effortless kinetic propulsion.',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'
    },
    {
      id: 3,
      tag: 'STYLE & PROPORTION',
      readTime: '5 MIN READ',
      title: 'Streetwear & Tailoring: A Guide to Styling the Alpha-1',
      summary: 'From wide-leg pleated wool trousers to heavy raw selvedge denim—curating silhouettes that elevate the rich burgundy footwear palette.',
      image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80'
    }
  ];

  // Community looks (Authentic collector footwear on feet)
  const communityLooks = [
    {
      handle: '@marcus.atelier',
      city: 'Paris',
      shoe: 'Alpha-1 Carbon',
      image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&q=80'
    },
    {
      handle: '@elena.arch',
      city: 'Milan',
      shoe: 'Heritage Court 88',
      image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80'
    },
    {
      handle: '@kenzo.stride',
      city: 'Tokyo',
      shoe: 'Trail Archive',
      image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=600&q=80'
    },
    {
      handle: '@sora.movement',
      city: 'Seoul',
      shoe: 'Alpha-1 Carbon',
      image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80'
    },
    {
      handle: '@david.studio',
      city: 'London',
      shoe: 'Limited Edition 01',
      image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80'
    }
  ];

  return (
    <div className="home-page">
      {/* 0. Tactile Leather Grain Overlay */}
      <div className="luxury-grain-overlay" aria-hidden="true" />

      {/* 1. High-Impact Editorial Hero Section (Burgundy Studio Hero) */}
      <section className="home-hero-container">
        <Hero3D 
          onExplore={(page) => onPageChange(page || 'shop')} 
          onOpenVideo={() => setShowVideoModal(true)}
        />
      </section>

      {/* 2. Limited Vault Drop Countdown Bar */}
      <div className="vault-countdown-strip" aria-label="Limited Edition Vault Allocation">
        <div className="container vault-flex-row">
          <div className="vault-meta">
            <span className="vault-live-dot" aria-hidden="true" />
            <span className="vault-title">VAULT ALLOCATION: BATCH 002 / 500 NUMBERED PAIRS</span>
            <span className="vault-allocation-badge">384 / 500 RESERVED</span>
          </div>

          {/* Live Ticking Countdown Timer */}
          <div className="vault-timer">
            <span className="timer-label">CLOSES IN:</span>
            <div className="timer-blocks">
              <span className="timer-unit"><strong>{String(countdown.days).padStart(2, '0')}</strong><small>D</small></span>
              <span className="timer-sep">:</span>
              <span className="timer-unit"><strong>{String(countdown.hours).padStart(2, '0')}</strong><small>H</small></span>
              <span className="timer-sep">:</span>
              <span className="timer-unit"><strong>{String(countdown.minutes).padStart(2, '0')}</strong><small>M</small></span>
              <span className="timer-sep">:</span>
              <span className="timer-unit timer-secs"><strong>{String(countdown.seconds).padStart(2, '0')}</strong><small>S</small></span>
            </div>
          </div>

          <button 
            type="button" 
            className="vault-reserve-btn"
            onClick={() => onPageChange('shop')}
            aria-label="Reserve Vault Allocation"
          >
            <span>RESERVE ALLOCATION</span>
            <span className="arrow-icon" aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {/* 3. Infinite Luxury Ticker Marquee Strip */}
      <div className="luxury-ticker-strip" aria-label="Brand Philosophy & Guarantees">
        <div className="ticker-track">
          <div className="ticker-content">
            <span>LIMITED ARTISAN RUNS</span>
            <span className="ticker-bullet">◆</span>
            <span>HAND-BURNISHED CALFSKIN</span>
            <span className="ticker-bullet">◆</span>
            <span>ENGINEERED IN PORTO</span>
            <span className="ticker-bullet">◆</span>
            <span>ZERO-DROP ERGONOMICS</span>
            <span className="ticker-bullet">◆</span>
            <span>WORLDWIDE COMPLIMENTARY EXPRESS</span>
            <span className="ticker-bullet">◆</span>
            <span>30-DAY CONCIERGE RETURNS</span>
            <span className="ticker-bullet">◆</span>
            <span>SOLEVIBE ATELIER</span>
            <span className="ticker-bullet">◆</span>
          </div>
          <div className="ticker-content" aria-hidden="true">
            <span>LIMITED ARTISAN RUNS</span>
            <span className="ticker-bullet">◆</span>
            <span>HAND-BURNISHED CALFSKIN</span>
            <span className="ticker-bullet">◆</span>
            <span>ENGINEERED IN PORTO</span>
            <span className="ticker-bullet">◆</span>
            <span>ZERO-DROP ERGONOMICS</span>
            <span className="ticker-bullet">◆</span>
            <span>WORLDWIDE COMPLIMENTARY EXPRESS</span>
            <span className="ticker-bullet">◆</span>
            <span>30-DAY CONCIERGE RETURNS</span>
            <span className="ticker-bullet">◆</span>
            <span>SOLEVIBE ATELIER</span>
            <span className="ticker-bullet">◆</span>
          </div>
        </div>
      </div>

      {/* 4. Curated Footwear Collections */}
      <section className="home-section categories-curated-section" aria-label="Footwear Collections">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-eyebrow">CURATED DISCIPLINES</span>
            <h2 className="editorial-heading section-heading">CURATED COLLECTIONS</h2>
            <p className="editorial-subheading">Explore precision craftsmanship across diverse athletic and urban disciplines.</p>
          </div>

          <div className="category-cards-grid">
            {/* Category 1: Road Running */}
            <div 
              className="discipline-card" 
              onClick={() => onPageChange('running')}
              onKeyDown={(e) => handleDisciplineKeyDown('running', e)}
              role="button"
              tabIndex={0}
              aria-label="Explore Road Running collection"
            >
              <div className="discipline-img-wrap">
                <span className="discipline-quick-view-pill" aria-hidden="true">QUICK VIEW</span>
                <img 
                  src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80" 
                  alt="Road Running" 
                  className="discipline-img"
                  style={{ filter: 'hue-rotate(330deg)' }}
                  loading="lazy"
                />
              </div>
              <div className="discipline-info">
                <h3 className="discipline-title">ROAD RUNNING</h3>
                <p className="discipline-desc">Spaceless, marathon, and high-cadence kinetic runners.</p>
                <span className="discipline-cta">EXPLORE ROAD →</span>
              </div>
            </div>

            {/* Category 2: Court & Street */}
            <div 
              className="discipline-card" 
              onClick={() => onPageChange('men')}
              onKeyDown={(e) => handleDisciplineKeyDown('men', e)}
              role="button"
              tabIndex={0}
              aria-label="Explore Court & Street collection"
            >
              <div className="discipline-img-wrap">
                <span className="discipline-quick-view-pill" aria-hidden="true">QUICK VIEW</span>
                <img 
                  src="https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80" 
                  alt="Court and Street Footwear" 
                  className="discipline-img"
                  loading="lazy"
                />
              </div>
              <div className="discipline-info">
                <h3 className="discipline-title">COURT & STREET</h3>
                <p className="discipline-desc">Heritage low-tops with hand-stitched strobel toning.</p>
                <span className="discipline-cta">EXPLORE COURT →</span>
              </div>
            </div>

            {/* Category 3: Trail Archive */}
            <div 
              className="discipline-card" 
              onClick={() => onPageChange('trail')}
              onKeyDown={(e) => handleDisciplineKeyDown('trail', e)}
              role="button"
              tabIndex={0}
              aria-label="Explore Trail Archive collection"
            >
              <div className="discipline-img-wrap">
                <span className="discipline-quick-view-pill" aria-hidden="true">QUICK VIEW</span>
                <img 
                  src="https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&q=80" 
                  alt="Trail Archive Footwear" 
                  className="discipline-img"
                  loading="lazy"
                />
              </div>
              <div className="discipline-info">
                <h3 className="discipline-title">TRAIL ARCHIVE</h3>
                <p className="discipline-desc">Rugged all-terrain lug outsoles and water-shedding membranes.</p>
                <span className="discipline-cta">EXPLORE TRAIL →</span>
              </div>
            </div>

            {/* Category 4: Limited Editions */}
            <div 
              className="discipline-card" 
              onClick={() => onPageChange('shop')}
              onKeyDown={(e) => handleDisciplineKeyDown('shop', e)}
              role="button"
              tabIndex={0}
              aria-label="Explore Limited Editions collection"
            >
              <div className="discipline-img-wrap">
                <span className="discipline-quick-view-pill" aria-hidden="true">QUICK VIEW</span>
                <img 
                  src="https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80" 
                  alt="Limited Editions" 
                  className="discipline-img"
                  style={{ filter: 'hue-rotate(320deg)' }}
                  loading="lazy"
                />
              </div>
              <div className="discipline-info">
                <h3 className="discipline-title">LIMITED EDITIONS</h3>
                <p className="discipline-desc">Numbered atelier drops crafted in batches of 500 pairs.</p>
                <span className="discipline-cta">EXPLORE EXCLUSIVE →</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Flagship Silhouette Deep-Dive with Colorway Switcher & 3D Tilt */}
      <section className="home-section flagship-deepdive-section" aria-label="Flagship Silhouette Spotlight">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-eyebrow">FLAGSHIP SPOTLIGHT</span>
            <h2 className="editorial-heading section-heading">THE ANATOMY OF GREATNESS</h2>
            <p className="editorial-subheading">Hover or tap the glowing hotspots to explore the biomimetic architecture of the SoleVibe Alpha-1 Carbon.</p>
          </div>

          <div className="flagship-showcase-card">
            {/* Left: Interactive Sneaker Stage with 3D Mouse Tilt & Colorway Switcher */}
            <div 
              className="flagship-visual-stage"
              onMouseMove={handleFlagshipMouseMove}
              onMouseLeave={handleFlagshipMouseLeave}
            >
              <div className="flagship-pedestal-glow" aria-hidden="true" />
              <img 
                src={currentColorway.img} 
                alt={`SoleVibe Alpha-1 Carbon in ${currentColorway.label}`} 
                className="flagship-sneaker-img"
                style={{
                  transform: `rotate(-14deg) rotateX(${flagshipTilt.x}deg) rotateY(${flagshipTilt.y}deg)`,
                  transition: flagshipTilt.x === 0 && flagshipTilt.y === 0 ? 'transform 0.5s ease-out' : 'transform 0.08s ease-out'
                }}
              />

              {/* Floating Hotspot Pins */}
              {flagshipHotspots.map((hotspot) => (
                <button
                  key={hotspot.id}
                  type="button"
                  className={`hotspot-pin ${activeHotspot === hotspot.id ? 'active' : ''}`}
                  style={{ top: hotspot.y, left: hotspot.x }}
                  onClick={() => setActiveHotspot(hotspot.id)}
                  aria-label={`Inspect ${hotspot.part}: ${hotspot.title}`}
                  aria-pressed={activeHotspot === hotspot.id}
                >
                  <span className="hotspot-pulse" />
                  <span className="hotspot-inner">{hotspot.id}</span>
                </button>
              ))}

              {/* Colorway Swatches Strip */}
              <div className="flagship-colorway-swatches" aria-label="Available leather colorways">
                <span className="colorway-label">COLORWAY:</span>
                {colorways.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    className={`colorway-swatch-btn ${activeColorway === c.id ? 'active' : ''}`}
                    style={{ 
                      backgroundColor: c.color,
                      border: c.border ? `2px solid ${c.border}` : undefined
                    }}
                    onClick={() => setActiveColorway(c.id)}
                    title={c.label}
                    aria-label={`Switch to ${c.label}`}
                    aria-pressed={activeColorway === c.id}
                  />
                ))}
              </div>
            </div>

            {/* Right: Component Detail & Rapid Checkout Console */}
            <div className="flagship-details-panel">
              <div className="flagship-part-indicator">
                <span className="part-badge">{currentHotspot.part}</span>
                <span className="part-counter">0{currentHotspot.id} / 04</span>
              </div>

              <h3 className="flagship-part-title">{currentHotspot.title}</h3>
              <p className="flagship-part-desc">{currentHotspot.desc}</p>

              {/* Active Colorway Telemetry */}
              <div className="selected-colorway-pill">
                <span className="swatch-dot" style={{ backgroundColor: currentColorway.color }} />
                <span>{currentColorway.label} — {currentColorway.desc}</span>
              </div>

              {/* Hotspot Navigators */}
              <div className="flagship-hotspot-nav" role="tablist" aria-label="Shoe components">
                {flagshipHotspots.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`flagship-nav-tab ${activeHotspot === h.id ? 'active' : ''}`}
                    onClick={() => setActiveHotspot(h.id)}
                  >
                    <span>0{h.id}</span>
                    <small>{h.part.split(' ')[0]}</small>
                  </button>
                ))}
              </div>

              {/* Size Selector & Quick Add */}
              <div className="flagship-purchase-box">
                <div className="flagship-size-header">
                  <span className="size-label">SELECT UK SIZE:</span>
                  <span className="size-guide-text">True to size fit</span>
                </div>

                <div className="flagship-size-grid">
                  {flagshipSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`flagship-size-btn ${selectedFlagshipSize === sz ? 'active' : ''}`}
                      onClick={() => setSelectedFlagshipSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                  {flagshipSizes.length === 0 && <span>No sizes listed for this product.</span>}
                </div>

                <div className="flagship-action-row">
                  <div className="flagship-price-wrap">
                    <span className="flagship-price">
                      {flagshipProduct
                        ? `₹${Number(flagshipProduct.price || 0).toLocaleString('en-IN')}`
                        : 'Not currently listed'}
                    </span>
                    <span className="flagship-tax">Incl. all taxes & express shipping</span>
                  </div>

                  <button
                    type="button"
                    className={`btn-primary flagship-add-btn ${flagshipAdded ? 'added' : ''}`}
                    onClick={handleFlagshipAddToCart}
                  >
                    <span>
                      {flagshipAdded
                        ? 'ADDED TO BAG ✓'
                        : flagshipProduct && Number(flagshipProduct.stock) > 0
                          ? 'ADD TO BAG →'
                          : 'EXPLORE PRODUCTS →'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Current Releases with Dynamic Tabs */}
      <section className="home-section current-releases-section" aria-label="Current Releases">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">CATALOG SPOTLIGHT</span>
              <h2 className="editorial-heading section-heading">CURRENT RELEASES</h2>
            </div>

            {/* Dynamic Category Tabs */}
            <div className="releases-tabs-bar" role="tablist" aria-label="Filter current releases">
              {[
                { id: 'all', label: 'ALL RELEASES' },
                { id: 'court', label: 'COURT & STREET' },
                { id: 'performance', label: 'PERFORMANCE' },
                { id: 'limited', label: 'LIMITED DROP' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  className={`release-tab-btn ${activeReleaseTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveReleaseTab(tab.id)}
                  role="tab"
                  aria-selected={activeReleaseTab === tab.id}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button 
              type="button" 
              onClick={() => onPageChange('shop')} 
              className="btn-link-action"
              aria-label="View all products in shop"
            >
              <span>View All Products</span>
              <span className="arrow-icon" aria-hidden="true">→</span>
            </button>
          </div>

          <div className="product-showcase-grid">
            {loading ? (
              [1, 2, 3, 4].map(i => <ProductSkeleton key={i} />)
            ) : displayedReleases.length > 0 ? (
              displayedReleases.map((product, idx) => (
                <ProductCard
                  key={product.id || product._id}
                  product={product}
                  index={idx}
                  onProductClick={handleProductCardClick}
                  isInWishlist={wishlist.some(w => (w.id || w._id) === (product.id || product._id))}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={onQuickView}
                  onAddToCart={onAddToCart}
                />
              ))
            ) : (
              <p className="body-md empty-state-note">Catalog synchronization in progress...</p>
            )}
          </div>
        </div>
      </section>

      {/* 7. Gender Editorial Split: Men's Atelier vs. Women's Collection (100% Shoes Focus) */}
      <section className="home-section gender-split-section" aria-label="Men's and Women's Atelier">
        <div className="container">
          <div className="gender-split-grid">
            {/* Left: Men's Atelier */}
            <div 
              className="gender-split-card"
              onClick={() => onPageChange('men')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => handleDisciplineKeyDown('men', e)}
              aria-label="Explore The Men's Atelier"
            >
              <img 
                src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=1200&q=85" 
                alt="Men's Luxury Footwear on Feet" 
                className="gender-bg-img"
                loading="lazy"
              />
              <div className="gender-overlay" />
              <div className="gender-card-content">
                <span className="gender-kicker">CURATED SILHOUETTES</span>
                <h3 className="gender-title">THE MEN'S ATELIER</h3>
                <p className="gender-desc">Architectural lines, strobel craftsmanship, and low-profile leather runners engineered for city navigation.</p>
                <span className="gender-cta-btn">EXPLORE MEN'S COLLECTION →</span>
              </div>
            </div>

            {/* Right: Women's Collection */}
            <div 
              className="gender-split-card"
              onClick={() => onPageChange('women')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => handleDisciplineKeyDown('women', e)}
              aria-label="Explore The Women's Collection"
            >
              <img 
                src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=85" 
                alt="Women's Designer Footwear on Feet" 
                className="gender-bg-img"
                loading="lazy"
              />
              <div className="gender-overlay" />
              <div className="gender-card-content">
                <span className="gender-kicker">CURATED SILHOUETTES</span>
                <h3 className="gender-title">THE WOMEN'S COLLECTION</h3>
                <p className="gender-desc">Sculpted ergonomics meet high-fashion minimalism. Lightweight, refined silhouettes crafted for all-day elegance.</p>
                <span className="gender-cta-btn">EXPLORE WOMEN'S COLLECTION →</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Craftsmanship & Architecture */}
      <section className="home-section craftsmanship-section" aria-label="Craftsmanship & Architecture">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-eyebrow">TECHNICAL EXCELLENCE</span>
            <h2 className="editorial-heading section-heading">CRAFTSMANSHIP & ARCHITECTURE</h2>
            <p className="editorial-subheading">Every silhouette is engineered with thoughtful materials and balanced cushioning.</p>
          </div>

          <div className="craftsmanship-grid">
            {/* Tech Pillar 1 */}
            <div className="craftsmanship-card">
              <div className="craftsmanship-sketch-wrap">
                <svg className="craftsmanship-sketch" viewBox="0 0 120 70" fill="none" stroke="currentColor">
                  <path d="M10 50 C25 50, 40 52, 60 52 C80 52, 100 48, 110 45 C108 38, 95 35, 75 35 C50 35, 30 38, 15 42 Z" strokeWidth="1.8" strokeLinecap="round"/>
                  <path d="M12 56 C30 56, 50 58, 70 58 C90 58, 105 54, 112 50" strokeWidth="1.2" strokeDasharray="3 3"/>
                  <path d="M25 42 L25 50 M45 40 L45 51 M65 40 L65 52 M85 38 L85 49" strokeWidth="1"/>
                </svg>
              </div>
              <div className="craftsmanship-copy">
                <span className="craftsmanship-index">01 /</span>
                <h3 className="craftsmanship-title">Dual-Density Cushioning</h3>
                <p className="craftsmanship-desc">Layered high-rebound cushioning provides effective shock absorption and responsive energy return.</p>
              </div>
            </div>

            {/* Tech Pillar 2 */}
            <div className="craftsmanship-card">
              <div className="craftsmanship-sketch-wrap">
                <svg className="craftsmanship-sketch" viewBox="0 0 120 70" fill="none" stroke="currentColor">
                  <path d="M15 50 C20 45, 30 35, 45 28 C60 22, 80 25, 95 32 C105 38, 108 45, 108 50 Z" strokeWidth="1.8" strokeLinecap="round"/>
                  <path d="M45 28 C50 35, 65 38, 85 42" strokeWidth="1.2"/>
                  <circle cx="55" cy="34" r="1.5" fill="currentColor"/>
                  <circle cx="65" cy="36" r="1.5" fill="currentColor"/>
                  <circle cx="75" cy="38" r="1.5" fill="currentColor"/>
                </svg>
              </div>
              <div className="craftsmanship-copy">
                <span className="craftsmanship-index">02 /</span>
                <h3 className="craftsmanship-title">Full-Grain Calfskin Upper</h3>
                <p className="craftsmanship-desc">Hand-selected premium calfskin leather burnished to a deep, lustrous patina that ages beautifully.</p>
              </div>
            </div>

            {/* Tech Pillar 3 */}
            <div className="craftsmanship-card">
              <div className="craftsmanship-sketch-wrap">
                <svg className="craftsmanship-sketch" viewBox="0 0 120 70" fill="none" stroke="currentColor">
                  <path d="M12 48 C25 46, 45 42, 65 38 C80 34, 98 42, 108 48 C95 54, 45 56, 12 48 Z" strokeWidth="1.8"/>
                  <path d="M18 48 C30 46, 50 43, 70 40 C85 37, 98 44, 104 48" strokeWidth="1.2" strokeDasharray="2 3"/>
                  <line x1="30" y1="46" x2="30" y2="52" strokeWidth="1.5"/>
                  <line x1="45" y1="45" x2="45" y2="52" strokeWidth="1.5"/>
                  <line x1="60" y1="43" x2="60" y2="52" strokeWidth="1.5"/>
                  <line x1="75" y1="42" x2="75" y2="51" strokeWidth="1.5"/>
                  <line x1="90" y1="44" x2="90" y2="50" strokeWidth="1.5"/>
                </svg>
              </div>
              <div className="craftsmanship-copy">
                <span className="craftsmanship-index">03 /</span>
                <h3 className="craftsmanship-title">Hand-Stitched Construction</h3>
                <p className="craftsmanship-desc">Artisan strobel and welt stitching delivers structural durability and flexible all-day movement.</p>
              </div>
            </div>

            {/* Tech Pillar 4 */}
            <div className="craftsmanship-card">
              <div className="craftsmanship-sketch-wrap">
                <svg className="craftsmanship-sketch" viewBox="0 0 120 70" fill="none" stroke="currentColor">
                  <path d="M12 45 C30 48, 55 46, 75 35 C88 28, 100 30, 108 38 C95 48, 65 58, 20 54 Z" strokeWidth="1.8"/>
                  <path d="M25 48 C45 50, 70 44, 85 35 C95 30, 102 33, 106 38" strokeWidth="1.5" stroke="#A52A45"/>
                  <path d="M35 49 L42 42 M55 47 L62 40 M75 42 L82 35" strokeWidth="1.2"/>
                </svg>
              </div>
              <div className="craftsmanship-copy">
                <span className="craftsmanship-index">04 /</span>
                <h3 className="craftsmanship-title">Carbon-Composite Propulsion</h3>
                <p className="craftsmanship-desc">Rigid carbon plate geometry engineered for smooth kinetic energy transfer and effortless stride.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Interactive 3-Step "Atelier Shoe Finder" Concierge Quiz */}
      <section className="home-section atelier-finder-section" aria-label="Atelier Shoe Finder">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-eyebrow">CONCIERGE ATELIER</span>
            <h2 className="editorial-heading section-heading">FIND YOUR PERFECT SILHOUETTE</h2>
            <p className="editorial-subheading">Answer 3 precision questions for a bespoke biomechanical recommendation tailored to your movement.</p>
          </div>

          <div className="finder-quiz-card">
            {!quizResultReady ? (
              <div className="quiz-steps-view">
                {/* Step Indicators */}
                <div className="quiz-progress-bar">
                  <div className={`quiz-step-pip ${quizStep >= 1 ? 'active' : ''}`}>01 / MOVEMENT</div>
                  <div className="quiz-step-line" />
                  <div className={`quiz-step-pip ${quizStep >= 2 ? 'active' : ''}`}>02 / CUSHIONING</div>
                  <div className="quiz-step-line" />
                  <div className={`quiz-step-pip ${quizStep >= 3 ? 'active' : ''}`}>03 / FIT PROFILE</div>
                </div>

                {/* Step 1: Movement */}
                {quizStep === 1 && (
                  <div className="quiz-question-box">
                    <h3 className="quiz-question-title">What defines your primary daily movement?</h3>
                    <div className="quiz-options-grid">
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.movement === 'street' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('movement', 'street')}
                      >
                        <span className="option-icon">🚶</span>
                        <strong>Urban Navigation & Street</strong>
                        <small>Long city walks, pavement, and casual luxury styling.</small>
                      </button>
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.movement === 'marathon' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('movement', 'marathon')}
                      >
                        <span className="option-icon">🏃</span>
                        <strong>High-Cadence Road Running</strong>
                        <small>Marathon training, fast tempos, and energy return.</small>
                      </button>
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.movement === 'trail' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('movement', 'trail')}
                      >
                        <span className="option-icon">🏔️</span>
                        <strong>Rugged All-Terrain & Trails</strong>
                        <small>Gravel paths, elevation changes, and maximum traction.</small>
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2: Cushioning */}
                {quizStep === 2 && (
                  <div className="quiz-question-box">
                    <h3 className="quiz-question-title">Which underfoot sensation do you prefer?</h3>
                    <div className="quiz-options-grid">
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.cushioning === 'ground' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('cushioning', 'ground')}
                      >
                        <span className="option-icon">⚡</span>
                        <strong>Responsive Ground Feel</strong>
                        <small>Low-profile drop with crisp, natural proprioception.</small>
                      </button>
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.cushioning === 'nitrogen' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('cushioning', 'nitrogen')}
                      >
                        <span className="option-icon">☁️</span>
                        <strong>Dual-Density Nitrogen Cloud</strong>
                        <small>Balanced dampening that absorbs shock all day.</small>
                      </button>
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.cushioning === 'carbon' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('cushioning', 'carbon')}
                      >
                        <span className="option-icon">🚀</span>
                        <strong>Carbon-Composite Propulsion</strong>
                        <small>Rigid rocker plate geometry for effortless forward roll.</small>
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Fit Profile */}
                {quizStep === 3 && (
                  <div className="quiz-question-box">
                    <h3 className="quiz-question-title">How do you prefer your upper fit?</h3>
                    <div className="quiz-options-grid">
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.fit === 'tailored' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('fit', 'tailored')}
                      >
                        <span className="option-icon">📐</span>
                        <strong>Precision Tailored Fit</strong>
                        <small>Snug Italian calfskin glove-fit around the midfoot.</small>
                      </button>
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.fit === 'standard' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('fit', 'standard')}
                      >
                        <span className="option-icon">✨</span>
                        <strong>Standard Ergonomic Volume</strong>
                        <small>Universal true-to-size fit for all-day comfort.</small>
                      </button>
                      <button 
                        type="button"
                        className={`quiz-option-btn ${quizAnswers.fit === 'wide' ? 'selected' : ''}`}
                        onClick={() => handleQuizAnswer('fit', 'wide')}
                      >
                        <span className="option-icon">👣</span>
                        <strong>Roomy Forefoot Splay</strong>
                        <small>Generous anatomical toe-box with zero metatarsal squeeze.</small>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Quiz Result Recommendation Card */
              <div className="quiz-result-view">
                <div className="result-badge-row">
                  <span className="result-match-score">🎯 {matchedShoe.score} BESPOKE MATCH</span>
                  <span className="result-category-tag">{matchedShoe.tag}</span>
                </div>

                <div className="result-content-grid">
                  <div className="result-image-box">
                    <img 
                      src={matchedShoe.image} 
                      alt={matchedShoe.name} 
                      className="result-shoe-img"
                    />
                  </div>

                  <div className="result-info-box">
                    <h3 className="result-shoe-title">{matchedShoe.name}</h3>
                    <p className="result-reason">{matchedShoe.reason}</p>

                    <div className="result-specs-strip">
                      <span className="spec-chip">{matchedShoe.drop}</span>
                      <span className="spec-chip">Tuscan Calfskin</span>
                      <span className="spec-chip">Ortholite Foam</span>
                      <span className="spec-price">{matchedShoe.price}</span>
                    </div>

                    <div className="result-actions-row">
                      <button 
                        type="button" 
                        className="btn-primary"
                        onClick={() => onPageChange('shop')}
                      >
                        <span>EXPLORE THIS SILHOUETTE</span>
                        <span className="arrow-icon" aria-hidden="true">→</span>
                      </button>

                      <button 
                        type="button" 
                        className="btn-reset-quiz"
                        onClick={() => {
                          setQuizResultReady(false);
                          setQuizStep(1);
                        }}
                      >
                        ↺ Retake Quiz
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. Editorial Campaign Lookbook: "The Autumn Atelier" */}
      <section className="home-section campaign-lookbook-section" aria-label="Campaign Lookbook">
        <div className="container">
          <div className="lookbook-banner-card">
            <div className="lookbook-visual-column">
              <img 
                src="https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1200&q=85" 
                alt="SoleVibe Luxury Footwear in Motion" 
                className="lookbook-img"
                loading="lazy"
              />
            </div>

            <div className="lookbook-content-column">
              <span className="section-eyebrow">AUTUMN / WINTER ATELIER • DROP 04</span>
              <h2 className="lookbook-title">FORM FOLLOWS MOTION</h2>
              <p className="lookbook-lead">
                Conceived in our Porto atelier, the Autumn series explores the harmony between raw architectural concrete and hand-treated calfskin. Designed for those who navigate the world with purpose.
              </p>

              {/* Companion Shoe Card in Lookbook */}
              <div className="lookbook-shoe-spotlight">
                <div className="spotlight-thumb-wrap">
                  <img 
                    src="/images/hero-burgundy-sneaker.png" 
                    alt="SoleVibe Heritage Court 88" 
                    className="spotlight-thumb"
                  />
                </div>
                <div className="spotlight-meta">
                  <span className="spotlight-label">FEATURED SILHOUETTE</span>
                  <h4 className="spotlight-name">Heritage Court 88 (Deep Burgundy)</h4>
                  <span className="spotlight-price">₹12,499</span>
                </div>
                <button
                  type="button"
                  className="spotlight-quickview-btn"
                  onClick={() => onPageChange('shop')}
                >
                  SHOP NOW →
                </button>
              </div>

              <div className="lookbook-actions">
                <button 
                  type="button" 
                  className="btn-primary" 
                  onClick={() => setShowVideoModal(true)}
                >
                  <span>WATCH ATELIER FILM ▶</span>
                </button>
                <button 
                  type="button" 
                  className="btn-link-action"
                  onClick={() => onPageChange('shop')}
                >
                  <span>Explore Campaign</span>
                  <span className="arrow-icon" aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Press Accolades & Verified Collector Reviews */}
      <section className="home-section press-reviews-section" aria-label="Press & Collector Accolades">
        <div className="container">
          {/* Press Quotes Banner */}
          <div className="press-quotes-grid">
            {pressQuotes.map((item, idx) => (
              <div key={idx} className="press-quote-card">
                <span className="press-tag">{item.tag}</span>
                <p className="press-quote-text">{item.quote}</p>
                <span className="press-publication">— {item.publication}</span>
              </div>
            ))}
          </div>

          {/* Collector Reviews Header */}
          <div className="reviews-section-header">
            <div>
              <span className="section-eyebrow">VERIFIED PERSPECTIVES</span>
              <h3 className="editorial-heading">COLLECTOR IMPRESSIONS</h3>
            </div>
            <div className="overall-rating-badge">
              <span className="gold-stars">★★★★★</span>
              <span className="rating-num">4.9 / 5.0</span>
              <span className="rating-count">(1,280+ Reviews)</span>
            </div>
          </div>

          {/* 3-Column Reviews Grid */}
          <div className="collector-reviews-grid">
            {collectorReviews.map((rev, idx) => (
              <div key={idx} className="collector-card">
                <div className="collector-card-header">
                  <span className="collector-stars">{'★'.repeat(rev.rating)}</span>
                  <span className="collector-verified-tag">{rev.verified}</span>
                </div>
                <h4 className="collector-review-title">“{rev.title}”</h4>
                <p className="collector-review-body">{rev.review}</p>
                <div className="collector-footer">
                  <span className="collector-author">{rev.author} • {rev.city}</span>
                  <span className="collector-shoe">{rev.shoe}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. SoleVibe Lifetime Care & Shoe Restoration Guarantee */}
      <section className="home-section lifetime-care-section" aria-label="Lifetime Care and Restoration">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-eyebrow">SOLEVIBE LIFETIME PROMISE</span>
            <h2 className="editorial-heading section-heading">CRAFTED TO ENDURE. SERVICED FOR LIFE.</h2>
            <p className="editorial-subheading">True luxury is built to be worn, recrafted, and treasured across decades.</p>
          </div>

          <div className="lifetime-care-grid">
            {/* Pillar 1 */}
            <div className="care-pillar-card">
              <div className="care-icon-badge">🌲</div>
              <h3 className="care-title">Aromatic Cedar Shoe Trees</h3>
              <p className="care-desc">
                Included complimentary with all numbered drops. Natural kiln-dried cedar absorbs moisture, neutralizes odor, and preserves the toe-box geometry.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="care-pillar-card">
              <div className="care-icon-badge">🍯</div>
              <h3 className="care-title">Organic Beeswax Balm</h3>
              <p className="care-desc">
                Each order ships with our custom Portuguese leather balm formulated with botanical oils to nourish Tuscan calfskin and deepen its burnished patina.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="care-pillar-card">
              <div className="care-icon-badge">🔨</div>
              <h3 className="care-title">Lifetime Resoling Concierge</h3>
              <p className="care-desc">
                After 500 miles, return your pair to our Porto workshop. Our master cobblers strip, re-stitch, and install fresh Vibram outsoles for endless steps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 13. The Insider Journal (Editorial Stories) */}
      <section className="home-section journal-section" aria-label="The Insider Journal">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">BRAND CULTURE & ATELIER</span>
              <h2 className="editorial-heading section-heading">THE INSIDER JOURNAL</h2>
            </div>
            <button 
              type="button" 
              onClick={() => onPageChange('story')} 
              className="btn-link-action"
              aria-label="Read all journal articles"
            >
              <span>Read All Stories</span>
              <span className="arrow-icon" aria-hidden="true">→</span>
            </button>
          </div>

          <div className="journal-cards-grid">
            {journalStories.map((story) => (
              <article 
                key={story.id} 
                className="journal-card"
                onClick={() => onPageChange('story')}
                role="button"
                tabIndex={0}
              >
                <div className="journal-img-wrap">
                  <img 
                    src={story.image} 
                    alt={story.title} 
                    className="journal-img"
                    loading="lazy"
                  />
                  <span className="journal-read-pill">{story.readTime}</span>
                </div>
                <div className="journal-content">
                  <span className="journal-tag">{story.tag}</span>
                  <h3 className="journal-title">{story.title}</h3>
                  <p className="journal-summary">{story.summary}</p>
                  <span className="journal-cta">READ ARTICLE →</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 14. Curated Community Gallery (#InSoleVibe) */}
      <section className="home-section community-gallery-section" aria-label="Community Gallery">
        <div className="community-header container">
          <span className="section-eyebrow">GLOBAL COMMUNITY</span>
          <h2 className="editorial-heading">#INSOLEVIBE ATELIER</h2>
          <p className="editorial-subheading">Styled across Paris, Milan, New York, Tokyo, and Seoul. Tag @SoleVibe to be featured.</p>
        </div>

        <div className="community-strip-grid">
          {communityLooks.map((look, idx) => (
            <div key={idx} className="community-photo-card">
              <img 
                src={look.image} 
                alt={`${look.shoe} styled by ${look.handle} in ${look.city}`} 
                className="community-photo"
                loading="lazy"
              />
              <div className="community-hover-overlay">
                <span className="community-handle">{look.handle}</span>
                <span className="community-city">{look.city}</span>
                <span className="community-shoe-tag">{look.shoe}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 15. Cinematographic Atelier Video Modal */}
      {showVideoModal && (
        <div 
          className="video-modal-backdrop" 
          onClick={() => setShowVideoModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="The Porto Atelier Short Film"
        >
          <div className="video-modal-container" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button" 
              className="video-modal-close-btn"
              onClick={() => setShowVideoModal(false)}
              aria-label="Close video player"
            >
              ✕
            </button>

            <div className="video-player-wrap">
              {/* High-Impact Visual Loop Reel */}
              <img 
                src="https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=1600&q=90" 
                alt="Master Shoemaker in Porto Atelier" 
                className="video-frame-backdrop"
              />
              <div className="video-ambient-overlay" />

              <div className="video-film-caption">
                <span className="film-kicker">CINEMATOGRAPHIC ESSAY • 03 MIN</span>
                <h3 className="film-title">THE PORTO ATELIER: BORN FROM MOVEMENT</h3>
                <p className="film-desc">
                  Inside the historic workshops of Northern Portugal, where century-old strobel stitching meets supercritical carbon plate geometry.
                </p>
                <button 
                  type="button" 
                  className="film-audio-pill"
                  onClick={() => setVideoMuted(prev => !prev)}
                  aria-label={videoMuted ? "Unmute Atelier Soundscape" : "Mute Atelier Soundscape"}
                >
                  <span className="audio-wave">{videoMuted ? '🔇' : '🔊 |||'}</span>
                  <span>{videoMuted ? 'AUDIO MUTED • CLICK TO LISTEN' : 'SOUNDSCAPE PLAYING • PORTO, PORTUGAL'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
