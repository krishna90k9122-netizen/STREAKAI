import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, motion, useReducedMotion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { MacbookScroll } from './components/ui/macbook-scroll';
import sneakScreen from '../images/hero_bg.png';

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

        <MacbookScroll
          isHero={true}
          background={<AmbientBackground variant="hero" />}
          title={
            <div className="hero-content">
              <span className="eyebrow">SNEAKAI · INVISIBLE AI INTERVIEW COPILOT FOR THE DESKTOP</span>
              <ReactiveHeading text="Your invisible AI interview copilot." className="hero-title text-gradient" as="h1" />
              <p className="hero-description">The invisible AI copilot for interviews, meetings, and your screen — it understands your screen, follows the conversation, and helps you respond with confidence.</p>
              <div className="cta-group">
                <motion.a href="#get-started" className="btn-primary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                  Get started
                </motion.a>
                <motion.a href="#download" className="btn-secondary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                  Download for Mac
                </motion.a>
              </div>
            </div>
          }
          badge={
            <a href="https://peerlist.io/manuarora">
              <Badge className="h-10 w-10 -rotate-12 transform" />
            </a>
          }
          src={sneakScreen}
          showGradient={false}
        />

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

// Peerlist logo badge component
const Badge = ({ className }) => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M56 28C56 43.464 43.464 56 28 56C12.536 56 0 43.464 0 28C0 12.536 12.536 0 28 0C43.464 0 56 12.536 56 28Z"
        fill="#00AA45"
      ></path>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M28 54C42.3594 54 54 42.3594 54 28C54 13.6406 42.3594 2 28 2C13.6406 2 2 13.6406 2 28C2 42.3594 13.6406 54 28 54ZM28 56C43.464 56 56 43.464 56 28C56 12.536 43.464 0 28 0C12.536 0 0 12.536 0 28C0 43.464 12.536 56 28 56Z"
        fill="#219653"
      ></path>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27.0769 12H15V46H24.3846V38.8889H27.0769C34.7305 38.8889 41 32.9048 41 25.4444C41 17.984 34.7305 12 27.0769 12ZM24.3846 29.7778V21.1111H27.0769C29.6194 21.1111 31.6154 23.0864 31.6154 25.4444C31.6154 27.8024 29.6194 29.7778 27.0769 29.7778H24.3846Z"
        fill="#24292E"
      ></path>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 11H29.0769C36.2141 11 42 16.5716 42 23.4444C42 30.3173 36.2141 35.8889 29.0769 35.8889H25.3846V43H18V11ZM25.3846 28.7778H29.0769C32.1357 28.7778 34.6154 26.39 34.6154 23.4444C34.6154 20.4989 32.1357 18.1111 29.0769 18.1111H25.3846V28.7778Z"
        fill="white"
      ></path>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17 10H29.0769C36.7305 10 43 15.984 43 23.4444C43 30.9048 36.7305 36.8889 29.0769 36.8889H26.3846V44H17V10ZM19 12V42H24.3846V34.8889H29.0769C35.6978 34.8889 41 29.7298 41 23.4444C41 17.1591 35.6978 12 29.0769 12H19ZM24.3846 17.1111H29.0769C32.6521 17.1111 35.6154 19.9114 35.6154 23.4444C35.6154 26.9775 32.6521 29.7778 29.0769 29.7778H24.3846V17.1111ZM26.3846 19.1111V27.7778H29.0769C31.6194 27.7778 33.6154 25.8024 33.6154 23.4444C33.6154 21.0864 31.6194 19.1111 29.0769 19.1111H26.3846Z"
        fill="#24292E"
      ></path>
    </svg>
  );
};

export default App;
