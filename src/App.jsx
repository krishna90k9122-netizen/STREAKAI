import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, motion, useReducedMotion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { MacbookScroll } from './components/ui/macbook-scroll';
import heroScreenshot from '../images/hero_bg.png';
import heroVideo from './video.mp4';

function Reveal({ children, className = '', delay = 0, ...props }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 40 }}
      whileInView={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: shouldReduceMotion ? 0.2 : 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

function ReactiveHeading({ text, className = '', as = 'h2' }) {
  const shouldReduceMotion = useReducedMotion();
  const [supportsHover, setSupportsHover] = useState(true);
  const letters = text.split('');
  const Component = as;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setSupportsHover(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  return (
    <Component className={className} aria-label={text} style={{ display: as === 'span' ? 'block' : 'inline-block' }}>
      {letters.map((char, index) => {
        const displayChar = char === ' ' ? '\u00A0' : char;
        return (
          <motion.span
            key={`${displayChar}-${index}`}
            aria-hidden="true"
            style={{ display: 'inline-block' }}
            whileHover={shouldReduceMotion || !supportsHover ? undefined : { scale: 1.38, y: -6, color: 'var(--accent-color)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            {displayChar}
          </motion.span>
        );
      })}
    </Component>
  );
}

function AmbientBackground({ variant }) {
  const shouldReduceMotion = useReducedMotion();

  const particles = [
    { left: '8%', top: '14%', duration: 9.2, delay: 0.2 },
    { left: '22%', top: '18%', duration: 8.1, delay: 0.5 },
    { left: '42%', top: '12%', duration: 10.5, delay: 0.3 },
    { left: '62%', top: '22%', duration: 9.4, delay: 0.7 },
    { left: '78%', top: '17%', duration: 7.9, delay: 1.1 },
    { left: '12%', top: '64%', duration: 10.1, delay: 0.4 },
    { left: '28%', top: '72%', duration: 8.9, delay: 0.9 },
    { left: '50%', top: '78%', duration: 9.6, delay: 1.2 },
    { left: '70%', top: '68%', duration: 10.3, delay: 0.8 },
    { left: '86%', top: '62%', duration: 8.7, delay: 1.4 },
    { left: '40%', top: '48%', duration: 11.1, delay: 1.0 },
    { left: '64%', top: '48%', duration: 9.7, delay: 1.3 },
  ];

  const heroParticles = useMemo(() => {
    return Array.from({ length: 32 }).map((_, i) => ({
      left: `${5 + Math.random() * 90}%`,
      top: `${20 + Math.random() * 75}%`,
      size: `${1.2 + Math.random() * 2.8}px`,
      duration: 10 + Math.random() * 12,
      delay: Math.random() * 10,
      drift: (Math.random() - 0.5) * 35,
    }));
  }, []);

  const bokehLights = [
    { left: '8%', top: '22%', size: '240px', color: 'rgba(0, 255, 127, 0.16)', x: [-25, 20, -25], y: [-15, 25, -15], duration: 20 }, // Left vivid green glow
    { left: '3%', top: '55%', size: '180px', color: 'rgba(46, 211, 155, 0.14)', x: [15, -25, 15], y: [10, -20, 10], duration: 24 },  // Lower left green glow
    { left: '42%', top: '15%', size: '210px', color: 'rgba(255, 170, 50, 0.12)', x: [-35, 25, -35], y: [15, -20, 15], duration: 26 },  // Amber city light (mid-right)
    { left: '72%', top: '30%', size: '270px', color: 'rgba(88, 95, 255, 0.08)', x: [20, -30, 20], y: [-25, 15, -25], duration: 22 },  // Violet bokeh (right)
    { left: '58%', top: '65%', size: '160px', color: 'rgba(0, 190, 255, 0.09)', x: [-15, 25, -15], y: [-10, 20, -10], duration: 18 },  // Blue bokeh (bottom-right)
    { left: '28%', top: '45%', size: '250px', color: 'rgba(255, 110, 70, 0.07)', x: [25, -15, 25], y: [20, -25, 20], duration: 30 },  // Warm red-orange (center-left)
  ];

  if (variant === 'hero') {
    return (
      <div className="ambient-layer ambient-hero-cinematic" aria-hidden="true">
        {/* Subtle grid pattern to resemble SaaS interface grid */}
        <div className="cinematic-grid-overlay" />

        {/* Soft radial vignette for depth */}
        <div className="cinematic-vignette" />

        {/* Cinematic gradient overlay */}
        <motion.div
          className="cinematic-gradient-overlay"
          animate={shouldReduceMotion ? {} : { opacity: [0.35, 0.45, 0.35] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* City light bokeh orbs */}
        {bokehLights.map((bokeh, index) => (
          <motion.div
            key={`bokeh-${index}`}
            className="bokeh-light"
            style={{
              left: bokeh.left,
              top: bokeh.top,
              width: bokeh.size,
              height: bokeh.size,
              background: `radial-gradient(circle, ${bokeh.color} 0%, transparent 70%)`,
            }}
            animate={shouldReduceMotion ? {} : {
              x: bokeh.x,
              y: bokeh.y,
              scale: [1, 1.06, 0.94, 1]
            }}
            transition={{
              duration: bokeh.duration,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />
        ))}

        {/* Floating light particles rising up */}
        {heroParticles.map((particle, index) => (
          <motion.span
            key={`hero-part-${index}`}
            className="ambient-particle cinematic-particle"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
            }}
            animate={shouldReduceMotion ? { opacity: 0.15 } : {
              y: [0, -140],
              x: [0, particle.drift, -particle.drift, 0],
              opacity: [0, 0.4, 0.4, 0]
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: 'easeOut'
            }}
          />
        ))}
      </div>
    );
  }

  // Fallback for other variants
  return (
    <div className={`ambient-layer ambient-${variant}`} aria-hidden="true">
      <motion.div
        className="aurora-layer"
        animate={shouldReduceMotion ? { opacity: 0.08 } : { x: [0, -28, 24, 0], y: [0, 18, -16, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ambient-orb ambient-orb-a"
        animate={shouldReduceMotion ? { opacity: 0.1 } : { x: [0, 28, -18, 0], y: [0, -20, 16, 0], scale: [1, 1.02, 0.98, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ambient-orb ambient-orb-b"
        animate={shouldReduceMotion ? { opacity: 0.08 } : { x: [0, -22, 18, 0], y: [0, 20, -18, 0], scale: [1, 0.97, 1.03, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      {variant !== 'closing' && (
        <motion.div
          className="ambient-orb ambient-orb-c"
          animate={shouldReduceMotion ? { opacity: 0.08 } : { x: [0, 16, -10, 0], y: [0, -14, 14, 0], scale: [1, 1.01, 0.99, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {particles.map((particle, index) => (
        <motion.span
          key={`${variant}-${index}`}
          className="ambient-particle"
          animate={shouldReduceMotion ? { opacity: 0.08 } : { y: [0, -10, 0], opacity: [0.05, 0.22, 0.05] }}
          transition={{ duration: particle.duration, repeat: Infinity, delay: particle.delay, ease: 'easeInOut' }}
          style={{ left: particle.left, top: particle.top }}
        />
      ))}
    </div>
  );
}

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [spotlight, setSpotlight] = useState({ hero: { x: 0, y: 0, opacity: 0 }, about: { x: 0, y: 0, opacity: 0 } });
  const [tiltState, setTiltState] = useState({});
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 500], [0, 20]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0.7]);
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const cursorXSpring = useSpring(cursorX, { stiffness: 120, damping: 22 });
  const cursorYSpring = useSpring(cursorY, { stiffness: 120, damping: 22 });
  const cursorRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = useMemo(() => [
    ['Pricing', '#pricing'],
    ['Download', '#download'],
    ['Get Started', '#get-started'],
    ['FAQ', '#faq'],
  ], []);

  const handleParagraphMove = (event, key) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setSpotlight((prev) => ({ ...prev, [key]: { x, y, opacity: 0.16 } }));
  };

  const handleParagraphLeave = (key) => {
    setSpotlight((prev) => ({ ...prev, [key]: { x: 0, y: 0, opacity: 0 } }));
  };

  const handleMouseMove = (event) => {
    if (typeof window === 'undefined' || shouldReduceMotion) return;
    const rect = document.body.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    cursorX.set(x);
    cursorY.set(y);
  };

  const handleCardMove = (event, key) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const px = (x / rect.width - 0.5) * 8;
    const py = (y / rect.height - 0.5) * 8;
    setTiltState((prev) => ({ ...prev, [key]: { rotateX: -py, rotateY: px, y: -4 } }));
  };

  const resetTilt = (key) => {
    setTiltState((prev) => ({ ...prev, [key]: { rotateX: 0, rotateY: 0, y: 0 } }));
  };

  return (
    <LazyMotion features={domAnimation}>
      <div className="app-shell" onMouseMove={handleMouseMove} ref={cursorRef}>
        <motion.div className="cursor-spotlight" style={{ x: cursorXSpring, y: cursorYSpring, opacity: shouldReduceMotion ? 0 : 0.2 }} aria-hidden="true" />
        <header className={scrolled ? 'scrolled' : ''}>
          <div className="container nav-container">
            <a href="#" className="logo-link" id="logo">
              SneakAI<span className="logo-dot">.</span>
            </a>

            <button
              className={`hamburger${mobileMenuOpen ? ' open' : ''}`}
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((value) => !value)}
            >
              <span></span><span></span><span></span>
            </button>

            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  className="mobile-nav-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                />
              )}
            </AnimatePresence>

            <motion.ul
              className={`nav-menu${mobileMenuOpen ? ' open' : ''}`}
              initial={false}
              animate={mobileMenuOpen ? { opacity: 1, x: 0 } : { opacity: 1, x: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              {navLinks.map((item, index) => (
                <motion.li
                  key={item[0]}
                  className="nav-item"
                  initial={false}
                  animate={mobileMenuOpen ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                  transition={{ delay: mobileMenuOpen ? index * 0.06 : 0 }}
                >
                  <a href={item[1]} onClick={() => setMobileMenuOpen(false)}>{item[0]}</a>
                </motion.li>
              ))}
              <motion.li initial={false} animate={mobileMenuOpen ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }} transition={{ delay: mobileMenuOpen ? navLinks.length * 0.06 : 0 }}>
                <a href="#signin" className="btn-signin" onClick={() => setMobileMenuOpen(false)}>Sign in</a>
              </motion.li>
            </motion.ul>
          </div>
        </header>

        {/* ── HERO SECTION ── Full-viewport with background image */}
        <section
          className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.93) 45%, rgba(0,0,0,0.55) 75%, rgba(0,0,0,0.3) 100%), url(${heroScreenshot})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
          }}
        >
          {/* Content — left aligned, pushed below fixed navbar */}
          <div className="relative z-10 max-w-7xl mx-auto w-full" style={{ paddingTop: '7rem', paddingBottom: '6rem', paddingLeft: '8rem', paddingRight: '4rem' }}>

            {/* Slogan */}
            <span className="inline-block text-[11px] tracking-[0.25em] text-neutral-400 font-medium uppercase mb-5 leading-none">
              SNEAKAI · INVISIBLE AI INTERVIEW COPILOT FOR THE DESKTOP
            </span>

            {/* Heading — controlled size so it fits cleanly on 2 lines */}
            <h1 className="font-extrabold tracking-[-0.02em] leading-[1] text-white mb-5" style={{ fontSize: 'clamp(2.6rem, 5.5vw, 6rem)', maxWidth: '28ch' }}>
              Your invisible AI{' '}
              <br />
              <span className="text-neutral-500">
                interview copilot.
              </span>
            </h1>

            {/* Description */}
            <p className="text-[15px] text-neutral-400 max-w-[400px] leading-relaxed mb-8">
              The invisible AI copilot for interviews, meetings, and your screen — it understands your screen, follows the conversation, and helps you respond with confidence.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <a
                href="#download"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '12px 28px',
                  borderRadius: '9999px',
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  fontSize: '14px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e5e5e5'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#ffffff'}
              >
                Get started
              </a>
              <a
                href="#chapter-01"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '12px 28px',
                  borderRadius: '9999px',
                  backgroundColor: '#1a1a1a',
                  border: '1px solid #404040',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2a2a2a'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1a1a1a'}
              >
                Download for Mac
              </a>
            </div>
          </div>

          {/* SCROLL indicator — bottom center */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-neutral-500 font-semibold uppercase animate-bounce z-10">
            <span>SCROLL</span>
            <div className="w-px h-5 bg-gradient-to-b from-neutral-500 to-transparent" />
          </div>
        </section>


        {/* ── MACBOOK SCROLL SECTION ── */}
        <section className="relative w-full overflow-hidden bg-[#030303] py-0 flex flex-col items-center">
          <MacbookScroll
            src={heroScreenshot}
            showGradient={false}
          />
        </section>

        <section className="chapter-pressure" id="chapter-01">
          <AmbientBackground variant="pressure" />
          <div className="container">
            <Reveal>
              <span className="section-label">CHAPTER 01 — PRESSURE</span>
            </Reveal>
            <Reveal delay={0.05}>
              <ReactiveHeading text="What if you never ran out of the right words?" className="section-title text-gradient" as="h2" />
            </Reveal>
            <Reveal delay={0.1}>
              <div className="listening-indicator">
                <span className="listening-dot"></span>
                <span className="listening-text">Listening...</span>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="chapter-moment" id="chapter-02">
          <div className="container">
            <motion.div className="moment-content" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}>
              <span className="section-label">CHAPTER 02 — THE MOMENT</span>
              <ReactiveHeading text="A difficult question. A long silence." className="section-title text-gradient" as="h2" />
              <p className="moment-desc" onMouseMove={(event) => handleParagraphMove(event, 'hero')} onMouseLeave={() => handleParagraphLeave('hero')} style={{ position: 'relative', overflow: 'hidden' }}>
                <span className="spotlight-layer" style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${spotlight.hero.x}px ${spotlight.hero.y}px, rgba(255,255,255,0.2), transparent 26%)`, opacity: spotlight.hero.opacity, pointerEvents: 'none', transition: 'opacity 0.2s ease' }} />
                Everything freezes. The cursor blinks. You feel the weight of the moment.<span className="blinking-cursor"></span>
              </p>
            </motion.div>
          </div>
        </section>

        <section className="chapter-understanding" id="chapter-03">
          <AmbientBackground variant="understanding" />
          <div className="container">
            <div className="understanding-layout">
              <Reveal>
                <div>
                  <span className="section-label">CHAPTER 03 — UNDERSTANDING</span>
                  <ReactiveHeading text="Quietly, SneakAI appears." className="section-title text-gradient" as="h2" />
                </div>
              </Reveal>
              <motion.div
                className="glass-panels-container"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.12 } },
                }}
              >
                {['Listening...', 'Reading screen...', 'Understanding context...', 'Thinking...'].map((text, index) => (
                  <motion.div
                    key={text}
                    className="glass-panel"
                    variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.003 }}
                  >
                    <span className="panel-dot" aria-hidden="true"></span>
                    <span className="panel-text">{text}</span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        <section className="chapter-confidence" id="chapter-04">
          <div className="container">
            <Reveal>
              <span className="section-label">CHAPTER 04 — CONFIDENCE</span>
            </Reveal>
            <Reveal delay={0.05}>
              <ReactiveHeading text="Not paragraphs. Just confidence." className="section-title text-gradient" as="h2" />
            </Reveal>
            <motion.div className="confidence-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
              {[
                ['SUGGESTED RESPONSE', 'A clear, structured answer — written in your voice.'],
                ['TALKING POINTS', 'Three things to mention, in order, without losing the thread.'],
                ['CONTEXT', 'What the other side said, what they care about, what to ask next.'],
              ].map(([header, desc], index) => (
                <motion.div
                  key={header}
                  className="confidence-card"
                  variants={{ hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.6 }}
                  onMouseMove={(event) => handleCardMove(event, `confidence-${index}`)}
                  onMouseLeave={() => resetTilt(`confidence-${index}`)}
                  animate={shouldReduceMotion ? { y: 0, rotateX: 0, rotateY: 0 } : (tiltState[`confidence-${index}`] || { rotateX: 0, rotateY: 0, y: 0 })}
                  whileHover={shouldReduceMotion ? { y: -4, scale: 1 } : { y: -4, scale: 1.01, rotateX: 0, rotateY: 0 }}
                  style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
                >
                  <span className="conf-card-header">{header}</span>
                  <p className="conf-card-desc">{desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="chapter-possibility" id="chapter-05">
          <div className="container">
            <Reveal>
              <span className="section-label">CHAPTER 05 — POSSIBILITY</span>
            </Reveal>
            <Reveal delay={0.05}>
              <ReactiveHeading text="Same product. Every context." className="section-title text-gradient" as="h2" />
            </Reveal>
            <div className="possibility-grid">
              {[
                ['INTERVIEWS', 'Stay sharp through every question.'],
                ['MEETINGS', 'Follow every thread, miss nothing.'],
                ['CODING', 'Context-aware help, where you work.'],
              ].map(([header, title], index) => (
                <motion.a
                  key={header}
                  href="#interviews"
                  className="possibility-card"
                  onMouseMove={(event) => handleCardMove(event, `possibility-${index}`)}
                  onMouseLeave={() => resetTilt(`possibility-${index}`)}
                  animate={shouldReduceMotion ? { y: 0, rotateX: 0, rotateY: 0 } : (tiltState[`possibility-${index}`] || { rotateX: 0, rotateY: 0, y: 0 })}
                  whileHover={shouldReduceMotion ? { y: -4, scale: 1 } : { y: -4, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                >
                  <div className="possibility-card-bg"></div>
                  <div className="possibility-card-overlay"></div>
                  <div className="possibility-card-content">
                    <span className="possibility-card-header">{header}</span>
                    <h3 className="possibility-card-title">{title}</h3>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-statement" id="closing">
          <AmbientBackground variant="closing" />
          <div className="container">
            <Reveal>
              <div className="closing-text-wrapper">
                <h2 className="text-gradient">
                  <ReactiveHeading text="Think clearly." className="" as="span" />
                  <ReactiveHeading text="Respond confidently." className="" as="span" />
                  <ReactiveHeading text="Stay present." className="" as="span" />
                </h2>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="whatis-section" id="what-is-sneakai">
          <div className="container">
            <Reveal>
              <div className="whatis-header">
                <span className="section-label">WHAT IS SNEAKAI</span>
                <h2 className="section-title text-gradient">SneakAI is an invisible desktop AI copilot.</h2>
                <p className="whatis-paragraph" onMouseMove={(event) => handleParagraphMove(event, 'about')} onMouseLeave={() => handleParagraphLeave('about')} style={{ position: 'relative', overflow: 'hidden' }}>
                  <span className="spotlight-layer" style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${spotlight.about.x}px ${spotlight.about.y}px, rgba(255,255,255,0.18), transparent 28%)`, opacity: spotlight.about.opacity, pointerEvents: 'none', transition: 'opacity 0.2s ease' }} />
                  SneakAI (also written “Sneak AI”) is an invisible desktop AI copilot for macOS and Windows. It reads your screen, follows the conversation in real time, and gives you clear, structured answers during interviews, meetings, presentations, online tests, and coding — while staying hidden from screen recordings and shared screens. You bring your own AI provider key and pay with one-time credits or a lifetime license, so there are no subscriptions.
                </p>
              </div>
            </Reveal>

            <motion.div className="features-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}>
              {[
                ['Real-time answers', 'Instant, structured responses while you speak or type — written in your own voice.'],
                ['Live screen reading', 'Understands what\'s on your screen and the conversation to give relevant help.'],
                ['Invisible by design', 'Hidden from screen recordings, capture tools, and shared screens — only you can see it.'],
                ['Works everywhere', 'Interviews, meetings, presentations, online tests, and coding sessions.'],
                ['Bring your own AI key', 'Connect your own provider — Gemini, OpenRouter, NVIDIA, or Groq.'],
                ['Credits, not subscriptions', 'Pay once for credits or a lifetime license. No recurring fees, no auto-renewals.'],
              ].map(([title, desc], index) => (
                <motion.div
                  key={title}
                  className="feature-card"
                  variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.55 }}
                  onMouseMove={(event) => handleCardMove(event, `feature-${index}`)}
                  onMouseLeave={() => resetTilt(`feature-${index}`)}
                  animate={shouldReduceMotion ? { y: 0, rotateX: 0, rotateY: 0 } : (tiltState[`feature-${index}`] || { rotateX: 0, rotateY: 0, y: 0 })}
                  whileHover={shouldReduceMotion ? { y: -4, scale: 1 } : { y: -4, scale: 1.01 }}
                  style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
                >
                  <h3 className="feature-title">{title}</h3>
                  <p className="feature-desc">{desc}</p>
                </motion.div>
              ))}
            </motion.div>

            <Reveal>
              <p className="whatis-footer-text">Available for macOS and Windows. Start with a low-cost trial, then continue with a one-time lifetime license or credit packs. Learn more on the <a href="#about">about page</a>, <a href="#pricing">pricing</a>, or <a href="#faq">FAQ</a>.</p>
            </Reveal>
          </div>
        </section>

        <section className="final-cta" id="get-started">
          <AmbientBackground variant="cta" />
          <div className="container">
            <Reveal>
              <div className="cta-box">
                <div className="cta-box-content">
                  <ReactiveHeading text="Never face an important conversation without SneakAI again." className="cta-title" as="h2" />
                  <div className="cta-group">
                    <motion.a href="#get-started" className="btn-primary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                      Get started
                    </motion.a>
                    <motion.a href="#pricing" className="btn-secondary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                      See pricing
                    </motion.a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <footer>
          <div className="container">
            <div className="footer-top">
              <div className="footer-brand-column">
                <a href="#" className="footer-logo">SneakAI<span className="logo-dot">.</span></a>
                <p className="footer-description">An invisible AI co-pilot for your desktop.</p>
                <div className="social-links">
                  <a href="#instagram" className="social-icon-link" aria-label="Instagram">...</a>
                  <a href="#x" className="social-icon-link" aria-label="X">...</a>
                  <a href="#linkedin" className="social-icon-link" aria-label="LinkedIn">...</a>
                  <a href="#youtube" className="social-icon-link" aria-label="YouTube">...</a>
                </div>
              </div>
              <div className="footer-column">
                <h4>PRODUCT</h4>
                <ul className="footer-links">
                  <li><a href="#home">Home</a></li>
                  <li><a href="#about">About</a></li>
                  <li><a href="#pricing">Pricing</a></li>
                  <li><a href="#download">Download</a></li>
                  <li><a href="#get-started">Get Started</a></li>
                </ul>
              </div>
              <div className="footer-column">
                <h4>SUPPORT</h4>
                <ul className="footer-links">
                  <li><a href="#faq">FAQ</a></li>
                  <li><a href="#contact">Contact</a></li>
                </ul>
              </div>
              <div className="footer-column">
                <h4>LEGAL</h4>
                <ul className="footer-links">
                  <li><a href="#terms">Terms & Conditions</a></li>
                  <li><a href="#privacy">Privacy Policy</a></li>
                  <li><a href="#cancellation">Cancellation & Refund Policy</a></li>
                  <li><a href="#shipping">Shipping & Delivery</a></li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <p className="copyright">© 2026 SneakAI. All rights reserved.</p>
              <p className="footer-extra-info">SneakAI · Payments processed securely via Cashfree · support@sneakai.in</p>
            </div>
          </div>
        </footer>
      </div>
    </LazyMotion>
  );
}

export default App;
