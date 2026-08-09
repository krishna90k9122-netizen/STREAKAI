import { useState, useRef } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring } from 'framer-motion';

/* ── Floating particle backdrop ── */
function PricingParticles() {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 12 + 8,
    delay: Math.random() * 6,
  }));

  return (
    <div className="pricing-particles" aria-hidden="true">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="pricing-particle"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{ y: [0, -40, 0], opacity: [0, 0.6, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ── Reveal animation wrapper ── */
function Reveal({ children, delay = 0, className = '' }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ── Tilt card wrapper ── */
function TiltCard({ children, className = '', style = {} }) {
  const ref = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 180, damping: 22 });
  const springY = useSpring(rotateY, { stiffness: 180, damping: 22 });

  const handleMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    rotateY.set(((e.clientX - cx) / rect.width) * 10);
    rotateX.set(-((e.clientY - cy) / rect.height) * 10);
  };

  const handleLeave = () => { rotateX.set(0); rotateY.set(0); };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ ...style, rotateX: springX, rotateY: springY, transformStyle: 'preserve-3d' }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}

/* ── Check icon ── */
const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7.5" stroke="rgba(0,255,127,0.3)" />
    <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#00ff7f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ── Main License cards ── */
function LicenseCard({ label, badge, name, price, sub, features, cta, featured }) {
  return (
    <TiltCard className={`pricing-license-card${featured ? ' pricing-license-card--featured' : ''}`}>
      {featured && <div className="pricing-featured-glow" aria-hidden="true" />}
      <div className="pricing-card-top">
        <span className="pricing-card-label">{label}</span>
        {badge && <span className="pricing-card-badge">{badge}</span>}
      </div>
      <h3 className="pricing-card-name">{name}</h3>
      <div className="pricing-card-price">
        <span className="pricing-price-symbol">₹</span>
        <span className="pricing-price-amount">{price}</span>
      </div>
      <p className="pricing-card-sub">{sub}</p>
      <ul className="pricing-card-features">
        {features.map((f, i) => (
          <li key={i}>
            <CheckIcon />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <motion.button
        className={`pricing-cta-btn${featured ? ' pricing-cta-btn--featured' : ''}`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        {cta}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.button>
    </TiltCard>
  );
}

/* ── Credit pack cards ── */
function CreditCard({ label, badge, icon, name, price, credits, freeCredits, features, popular }) {
  return (
    <TiltCard className={`pricing-credit-card${popular ? ' pricing-credit-card--popular' : ''}`}>
      {popular && <div className="pricing-credit-glow" aria-hidden="true" />}
      <div className="pricing-credit-top">
        <span className="pricing-card-label">{label}</span>
        {badge && <span className="pricing-credit-badge">{badge}</span>}
      </div>
      <div className="pricing-credit-icon">{icon}</div>
      <h3 className="pricing-credit-name">{name}</h3>
      <div className="pricing-card-price">
        <span className="pricing-price-symbol">₹</span>
        <span className="pricing-price-amount">{price}</span>
      </div>
      <p className="pricing-credit-meta">
        {credits} credits {freeCredits && <span className="pricing-free-tag">+{freeCredits} free</span>}
      </p>
      <ul className="pricing-card-features pricing-card-features--sm">
        {features.map((f, i) => (
          <li key={i}>
            <CheckIcon />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <motion.button
        className={`pricing-cta-btn pricing-cta-btn--credit${popular ? ' pricing-cta-btn--popular' : ''}`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        Buy pack
      </motion.button>
    </TiltCard>
  );
}

/* ── Coupon section ── */
function CouponSection() {
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(false);

  return (
    <Reveal delay={0.1}>
      <div className="pricing-coupon-wrap">
        <span className="pricing-coupon-label">COUPON</span>
        <div className="pricing-coupon-row">
          <input
            type="text"
            className="pricing-coupon-input"
            placeholder="ENTER COUPON CODE"
            value={code}
            onChange={(e) => { setCode(e.target.value); setApplied(false); }}
          />
          <motion.button
            className={`pricing-coupon-btn${applied ? ' pricing-coupon-btn--applied' : ''}`}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => code && setApplied(true)}
          >
            {applied ? '✓ Applied' : 'Apply'}
          </motion.button>
        </div>
      </div>
    </Reveal>
  );
}

/* ── Main Pricing Page ── */
export default function PricingPage() {
  const licenseCards = [
    {
      label: 'LIFETIME',
      badge: 'BEST VALUE',
      name: 'App License',
      price: '599',
      sub: 'Includes 3 complimentary credits',
      features: [
        'Lifetime access — pay once',
        'All core tools: chat, screen, interview',
        '3 complimentary Sneak credits',
        'Free updates forever',
      ],
      cta: 'Buy lifetime access',
      featured: true,
    },
    {
      label: 'TRY FIRST',
      name: 'Paid Trial',
      price: '99',
      sub: '2-day access + 2 credits',
      features: [
        'Full feature access',
        '2 Sneak credits included',
        'Converts to credits if you upgrade',
        'One trial per person',
      ],
      cta: 'Start trial',
      featured: false,
    },
  ];

  const creditCards = [
    {
      label: 'CREDIT PACK',
      icon: '🔗',
      name: 'Starter',
      price: '499',
      credits: '3',
      features: [
        '3 Sneak credits',
        '≈ 30 minutes of Sneak mode',
        'Works across chat, screen & interview',
        'Credits stack on your balance',
        'Valid for one year',
      ],
    },
    {
      label: 'CREDIT PACK',
      badge: 'POPULAR',
      icon: '💳',
      name: 'Plus',
      price: '999',
      credits: '10',
      freeCredits: '2',
      popular: true,
      features: [
        '10 Sneak credits',
        '≈ 100 minutes of Sneak mode',
        'Works across chat, screen & interview',
        'Credits stack on your balance',
        'Valid for one year',
      ],
    },
    {
      label: 'CREDIT PACK',
      icon: '📦',
      name: 'Pro',
      price: '1,399',
      credits: '16',
      freeCredits: '4',
      features: [
        '16 Sneak credits',
        '≈ 160 minutes of Sneak mode',
        'Works across chat, screen & interview',
        'Credits stack on your balance',
        'Valid for one year',
      ],
    },
  ];

  return (
    <div className="pricing-page">
      <PricingParticles />

      {/* Ambient background glows */}
      <div className="pricing-ambient" aria-hidden="true">
        <div className="pricing-ambient-orb pricing-ambient-orb--1" />
        <div className="pricing-ambient-orb pricing-ambient-orb--2" />
      </div>

      {/* Hero */}
      <header className="pricing-hero">
        <Reveal>
          <span className="pricing-eyebrow">PRICING</span>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="pricing-hero-title">
            <span className="pricing-hero-line--white">Pay once.</span>
            <span className="pricing-hero-line--dim">Top up if you want to.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="pricing-hero-sub">
            No subscriptions. No surprises. Just credits when you need them.
          </p>
        </Reveal>
      </header>

      {/* License Cards */}
      <section className="pricing-section">
        <div className="pricing-license-grid">
          {licenseCards.map((card, i) => (
            <Reveal key={card.name} delay={i * 0.08}>
              <LicenseCard {...card} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Credits section */}
      <section className="pricing-section pricing-section--credits">
        <Reveal>
          <div className="pricing-credits-header">
            <h2 className="pricing-credits-title">Sneak credits</h2>
            <p className="pricing-credits-desc">
              1 credit = 10 minutes of Sneak mode. Buy a pack any time — credits stack on top of your trial or license.
            </p>
          </div>
        </Reveal>
        <div className="pricing-credit-grid">
          {creditCards.map((card, i) => (
            <Reveal key={card.name} delay={i * 0.08}>
              <CreditCard {...card} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Coupon */}
      <section className="pricing-section pricing-section--coupon">
        <CouponSection />
        <Reveal delay={0.15}>
          <p className="pricing-footer-note">
            Prices shown in your local currency (INR) based on your country.
          </p>
        </Reveal>
      </section>
    </div>
  );
}
