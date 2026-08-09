import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, motion, useReducedMotion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { MacbookScroll } from './components/ui/macbook-scroll';
import heroScreenshot from '../images/hero_bg.png';
import sneakaiLogo from '../images/sneakai_logo.png';
import heroVideo from './video.mp4';
import DepthText from './components/DepthText';
import BorderGlow from './components/core/BorderGlow';
import MagicRings from './components/core/MagicRings';
import PremiumBackground from './components/core/PremiumBackground';
import PricingPage from './components/PricingPage';

const MotionBorderGlow = motion(BorderGlow);

const renderHoverText = (text) => {
  return text.split('').map((char, index) => (
    <span key={index} className="hero-letter">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
};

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
  const Component = as;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setSupportsHover(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  const words = text.split(' ');

  return (
    <Component className={className} aria-label={text} style={{ display: as === 'span' ? 'block' : 'inline-block' }}>
      {words.map((word, wordIdx) => {
        return (
          <span key={wordIdx}>
            <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {word.split('').map((char, charIdx) => {
                const globalIdx = `${wordIdx}-${charIdx}`;
                return (
                  <motion.span
                    key={globalIdx}
                    aria-hidden="true"
                    style={{ display: 'inline-block' }}
                    whileHover={shouldReduceMotion || !supportsHover ? undefined : { scale: 1.38, y: -6, color: 'var(--accent-color)' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
            {wordIdx < words.length - 1 && ' '}
          </span>
        );
      })}
    </Component>
  );
}

// LetterHoverHeading — per-letter hover.
// Does NOT use text-gradient class because that sets -webkit-text-fill-color:transparent
// which makes child spans invisible. Instead uses solid white by default, green on hover.
function LetterHoverHeading({ text, className }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  let globalCharIndex = 0;
  const lines = text.split('\n');

  return (
    <h2
      className={className}
      aria-label={text}
      style={{
        display: 'inline-block',
        // Override the text-gradient's transparent fill so letters are always visible
        WebkitTextFillColor: 'white',
        color: 'white',
      }}
    >
      {lines.map((line, lineIdx) => {
        const words = line.split(' ');
        return (
          <span key={lineIdx} style={{ display: 'block' }}>
            {words.map((word, wordIdx) => {
              return (
                <span key={wordIdx}>
                  <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                    {word.split('').map((char) => {
                      const currentIndex = globalCharIndex++;
                      const isHovered = !shouldReduceMotion && hoveredIdx === currentIndex;
                      return (
                        <span
                          key={currentIndex}
                          aria-hidden="true"
                          onMouseEnter={() => !shouldReduceMotion && setHoveredIdx(currentIndex)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          style={{
                            display: 'inline-block',
                            cursor: 'default',
                            transition: 'transform 300ms cubic-bezier(0.34,1.2,0.64,1), color 280ms ease, text-shadow 280ms ease, -webkit-text-fill-color 280ms ease',
                            transform: isHovered ? 'scale(1.2)' : 'scale(1)',
                            WebkitTextFillColor: isHovered ? '#00ff7f' : 'white',
                            color: isHovered ? '#00ff7f' : 'white',
                            textShadow: isHovered ? '0 0 14px rgba(0,255,127,0.6)' : 'none',
                          }}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                  {wordIdx < words.length - 1 && ' '}
                </span>
              );
            })}
          </span>
        );
      })}
    </h2>
  );
}

// ActiveScannerDisplay — unique visualization for Chapter 3 representing the copilot features
function ActiveScannerDisplay() {
  const [typedText, setTypedText] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const steps = useMemo(() => [
    'AUDIO: "How do you handle async state in React?"',
    'SCANNING: screen viewport keywords extracted...',
    'NEURAL: fetching answers from context vector db...',
    'GENERATING: clear and structured talking points...',
    'SUCCESS: answer compiled. ready in copilot.'
  ], []);

  useEffect(() => {
    let charIdx = 0;
    let isMounted = true;
    const interval = setInterval(() => {
      if (!isMounted) return;
      setTypedText((prev) => prev + (steps[currentStep][charIdx] || ''));
      charIdx++;
      if (charIdx >= steps[currentStep].length + 15) {
        clearInterval(interval);
        setTimeout(() => {
          if (!isMounted) return;
          setTypedText('');
          setCurrentStep((prev) => (prev + 1) % steps.length);
        }, 1200);
      }
    }, 35);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [currentStep, steps]);

  return (
    <div className="active-scanner-grid">
      {/* 1. Audio stream (Listening) */}
      <div className="scanner-widget">
        <div className="widget-header">
          <span className="widget-dot green"></span>
          <span className="widget-title">AUDIO_STREAM</span>
        </div>
        <div className="soundwave-container">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="soundwave-bar" style={{ animationDelay: `${i * 0.15}s` }}></span>
          ))}
        </div>
      </div>

      {/* 2. Screen capture (Reading Screen) */}
      <div className="scanner-widget">
        <div className="widget-header">
          <span className="widget-dot blue"></span>
          <span className="widget-title">SCREEN_CAPTURE</span>
        </div>
        <div className="vision-container">
          <div className="mock-screen">
            <div className="mock-line mock-line-1"></div>
            <div className="mock-line mock-line-2"></div>
            <div className="mock-line mock-line-3"></div>
            <div className="scanner-laser"></div>
          </div>
        </div>
      </div>

      {/* 3. Neural routing (Understanding Context) */}
      <div className="scanner-widget">
        <div className="widget-header">
          <span className="widget-dot purple"></span>
          <span className="widget-title">NEURAL_ROUTING</span>
        </div>
        <div className="neural-container">
          <div className="neural-node node-center"></div>
          <div className="neural-node node-orbit-1"></div>
          <div className="neural-node node-orbit-2"></div>
          <div className="neural-pulse-ring"></div>
        </div>
      </div>

      {/* 4. Thinking Engine (Thinking) */}
      <div className="scanner-widget">
        <div className="widget-header">
          <span className="widget-dot orange"></span>
          <span className="widget-title">THINKING_ENGINE</span>
        </div>
        <div className="terminal-container">
          <div className="terminal-prompt">&gt; {typedText}<span className="terminal-cursor"></span></div>
        </div>
      </div>
    </div>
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
          animate={shouldReduceMotion ? { opacity: 0.08 } : { y: [0, -180], x: [0, 35, -35, 0], opacity: [0, 0.85, 0.85, 0] }}
          transition={{ duration: particle.duration, repeat: Infinity, delay: particle.delay, ease: 'easeOut' }}
          style={{ left: particle.left, top: particle.top }}
        />
      ))}
    </div>
  );
}

const cardData = [
  {
    title: 'Real-time answers',
    desc: 'Instant, structured responses while you speak or type — written in your own voice.',
    subPoints: ['Voice match tech', 'Latency < 1.2s', 'Custom prompt guides'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M8 10h.01M12 10h.01M16 10h.01" strokeWidth="2.5" />
      </svg>
    )
  },
  {
    title: 'Live screen reading',
    desc: "Understands what's on your screen and the conversation to give relevant help.",
    subPoints: ['OCR Scan Engine', 'Contextual reasoning', 'Multi-window support'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <path d="M5 8h14" strokeWidth="1.5" opacity="0.7" />
      </svg>
    )
  },
  {
    title: 'Invisible by design',
    desc: 'Hidden from screen recordings, capture tools, and shared screens — only you can see it.',
    subPoints: ['Overlay Cloak tech', 'Hardware stealth', 'Self-hiding hotkey'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    )
  },
  {
    title: 'Works everywhere',
    desc: 'Interviews, meetings, presentations, online tests, and coding sessions.',
    subPoints: ['Universal app support', 'IDE deep integration', 'Secure test bypass'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    )
  },
  {
    title: 'Bring your own AI key',
    desc: 'Connect your own provider — Gemini, OpenRouter, NVIDIA, or Groq.',
    subPoints: ['Zero markup API rates', 'Provider key swaps', '100% local contexts'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />
        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />
        <line x1="20" y1="9" x2="23" y2="9" />
        <line x1="20" y1="15" x2="23" y2="15" />
        <line x1="1" y1="9" x2="4" y2="9" />
        <line x1="1" y1="15" x2="4" y2="15" />
      </svg>
    )
  },
  {
    title: 'Credits, not subscriptions',
    desc: 'Pay once for credits or a lifetime license. No recurring fees, no auto-renewals.',
    subPoints: ['Lifetime license tier', 'Roll-over credits', 'Scalable top-ups'],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    )
  }
];

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [page, setPage] = useState(() => window.location.hash === '#/pricing' ? 'pricing' : 'home');
  const [spotlight, setSpotlight] = useState({ hero: { x: 0, y: 0, opacity: 0 }, about: { x: 0, y: 0, opacity: 0 } });
  const [tiltState, setTiltState] = useState({});
  const [deckOrder, setDeckOrder] = useState([0, 1, 2, 3, 4, 5]);
  const [animatingCard, setAnimatingCard] = useState(null);
  const lastTriggerTime = useRef(0);
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const stackSectionRef = useRef(null);
  const { scrollYProgress: stackScrollY } = useScroll({
    target: stackSectionRef,
    offset: ["start start", "end end"]
  });

  const card0Opacity = useTransform(stackScrollY, [0, 0.10, 0.22], [1, 1, 0], { clamp: true });
  const card0Y = useTransform(stackScrollY, [0, 0.10, 0.22], [0, 0, -480], { clamp: true });
  const card0Scale = useTransform(stackScrollY, [0, 0.10, 0.22], [1, 1, 0.95], { clamp: true });

  const card1Opacity = useTransform(stackScrollY, [0, 0.26, 0.38], [1, 1, 0], { clamp: true });
  const card1Y = useTransform(stackScrollY, [0, 0.10, 0.22, 0.26, 0.38], [20, 20, 0, 0, -480], { clamp: true });
  const card1Scale = useTransform(stackScrollY, [0, 0.10, 0.22, 0.26, 0.38], [0.98, 0.98, 1, 1, 0.95], { clamp: true });

  const card2Opacity = useTransform(stackScrollY, [0, 0.42, 0.54], [1, 1, 0], { clamp: true });
  const card2Y = useTransform(stackScrollY, [0, 0.26, 0.38, 0.42, 0.54], [40, 20, 0, 0, -480], { clamp: true });
  const card2Scale = useTransform(stackScrollY, [0, 0.26, 0.38, 0.42, 0.54], [0.96, 0.98, 1, 1, 0.95], { clamp: true });

  const card3Opacity = useTransform(stackScrollY, [0, 0.58, 0.70], [1, 1, 0], { clamp: true });
  const card3Y = useTransform(stackScrollY, [0, 0.42, 0.54, 0.58, 0.70], [60, 40, 0, 0, -480], { clamp: true });
  const card3Scale = useTransform(stackScrollY, [0, 0.42, 0.54, 0.58, 0.70], [0.94, 0.96, 1, 1, 0.95], { clamp: true });

  const card4Opacity = useTransform(stackScrollY, [0, 0.74, 0.86], [1, 1, 0], { clamp: true });
  const card4Y = useTransform(stackScrollY, [0, 0.58, 0.70, 0.74, 0.86], [80, 60, 0, 0, -480], { clamp: true });
  const card4Scale = useTransform(stackScrollY, [0, 0.58, 0.70, 0.74, 0.86], [0.92, 0.94, 1, 1, 0.95], { clamp: true });

  const card5Opacity = useTransform(stackScrollY, [0, 1], [1, 1], { clamp: true });
  const card5Y = useTransform(stackScrollY, [0, 0.74, 0.86], [100, 40, 0], { clamp: true });
  const card5Scale = useTransform(stackScrollY, [0, 0.74, 0.86], [0.90, 0.95, 1], { clamp: true });

  const cardTransforms = [
    { opacity: card0Opacity, y: card0Y, scale: card0Scale },
    { opacity: card1Opacity, y: card1Y, scale: card1Scale },
    { opacity: card2Opacity, y: card2Y, scale: card2Scale },
    { opacity: card3Opacity, y: card3Y, scale: card3Scale },
    { opacity: card4Opacity, y: card4Y, scale: card4Scale },
    { opacity: card5Opacity, y: card5Y, scale: card5Scale }
  ];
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
    const onHash = () => setPage(window.location.hash === '#/pricing' ? 'pricing' : 'home');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = useMemo(() => [
    {
      name: 'Home',
      href: '#',
      icon: (
        <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      ),
      active: true
    },
    {
      name: 'Pricing',
      href: '#/pricing',
      icon: (
        <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23"></line>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
      )
    },
    {
      name: 'Download',
      href: '#download',
      icon: (
        <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
      )
    },
    {
      name: 'Get Started',
      href: '#get-started',
      icon: (
        <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      )
    },
    {
      name: 'FAQ',
      href: '#faq',
      icon: (
        <svg className="nav-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      )
    }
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

  const triggerCycle = () => {
    if (animatingCard !== null) return;
    const now = Date.now();
    if (now - lastTriggerTime.current < 900) return;
    lastTriggerTime.current = now;

    const frontCardId = deckOrder[0];
    setAnimatingCard(frontCardId);

    setTimeout(() => {
      setDeckOrder((prev) => [...prev.slice(1), prev[0]]);
      setAnimatingCard(null);
    }, 450);
  };

  const handleStackMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeY = event.clientY - rect.top;

    if (relativeY < rect.height * 0.35) {
      triggerCycle();
    }
  };

  const handleStackClick = () => {
    triggerCycle();
  };



  return (
    <LazyMotion features={domAnimation}>
      <div className="app-shell" onMouseMove={handleMouseMove} ref={cursorRef}>
        <motion.div className="cursor-spotlight" style={{ x: cursorXSpring, y: cursorYSpring, opacity: shouldReduceMotion ? 0 : 0.2 }} aria-hidden="true" />
        <header className={scrolled ? 'scrolled' : ''}>
          <div className="container nav-container">
            <a href="#" className="logo-link" id="logo">
              <img src={sneakaiLogo} alt="SneakAI Logo" className="logo-img-icon" />
              <span>SneakAI</span><span className="logo-dot">.</span>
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

            <div className="nav-menu-wrapper">
              <motion.ul
                className={`nav-menu${mobileMenuOpen ? ' open' : ''}`}
                initial={false}
                animate={mobileMenuOpen ? { opacity: 1, x: 0 } : { opacity: 1, x: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                {navLinks.map((item, index) => (
                  <motion.li
                    key={item.name}
                    className={`nav-item ${(item.name === 'Home' && page === 'home') ||
                        (item.name === 'Pricing' && page === 'pricing')
                        ? 'active' : ''
                      }`}
                    initial={false}
                    animate={mobileMenuOpen ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
                    transition={{ delay: mobileMenuOpen ? index * 0.06 : 0 }}
                  >
                    <a href={item.href} onClick={() => setMobileMenuOpen(false)}>
                      {item.icon}
                      <span>{item.name}</span>
                    </a>
                  </motion.li>
                ))}
                <motion.li initial={false} animate={mobileMenuOpen ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }} transition={{ delay: mobileMenuOpen ? navLinks.length * 0.06 : 0 }}>
                  <a href="#signin" className="btn-signin-gradient" onClick={() => setMobileMenuOpen(false)}>
                    <span>Sign in</span>
                    <svg className="btn-signin-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </a>
                </motion.li>
              </motion.ul>


            </div>
          </div>
        </header>

        {/* ── PAGE ROUTER ── */}
        {page === 'pricing' ? (
          <PricingPage />
        ) : (
          <>

            {/* ── HERO SECTION ── Full-viewport with background image */}
            <section
              className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden"
              style={{
                backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.93) 45%, rgba(0,0,0,0.55) 75%, rgba(0,0,0,0.3) 100%), url(${heroScreenshot})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center center',
              }}
            >
              <div className="absolute inset-0 z-0 pointer-events-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, pointerEvents: 'none' }}>
                <MagicRings
                  color="#00ff88"
                  colorTwo="#00ff88"
                  speed={0.35}
                  ringCount={6}
                  attenuation={10}
                  lineThickness={2}
                  baseRadius={0.35}
                  radiusStep={0.1}
                  scaleRate={0.1}
                  opacity={0.45}
                  noiseAmount={0.04}
                  rotation={0}
                  ringGap={1.5}
                  fadeIn={0.7}
                  fadeOut={0.5}
                  followMouse={true}
                  mouseInfluence={0.15}
                  hoverScale={1.1}
                  parallax={0.04}
                  clickBurst={false}
                />
              </div>

              {/* Content — center aligned, perfectly framed inside MagicRings */}
              <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col items-center text-center hero-content-shift" style={{ paddingTop: '7rem', paddingBottom: '12rem', paddingLeft: '1rem', paddingRight: '1rem' }}>

                {/* Slogan */}
                <motion.span
                  className="inline-block hero-eyebrow mb-6 leading-none"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                >
                  SNEAKAI · INVISIBLE AI INTERVIEW COPILOT FOR THE DESKTOP
                </motion.span>

                <motion.h1
                  className="hero-heading mb-6"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {renderHoverText("Your invisible")}
                  <br />
                  {renderHoverText("AI")}
                  <br />
                  {renderHoverText("interview")}
                  <br />
                  <span
                    style={{
                      background: 'linear-gradient(135deg, #00ff7f 0%, #00e5ff 50%, #a78bfa 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      filter: 'drop-shadow(0 0 24px rgba(0, 255, 127, 0.45))',
                      display: 'inline-block',
                    }}
                  >
                    {renderHoverText("copilot.")}
                  </span>
                </motion.h1>

                {/* Description */}
                <motion.p
                  className="hero-desc mb-10 mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  The invisible AI copilot for interviews, meetings, and your screen — it understands your screen, follows the conversation, and helps you respond with confidence.
                </motion.p>

                <motion.div
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginTop: '2rem' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href="#download"
                    className="hero-btn-primary"
                  >
                    <span>Get started</span>
                    <svg className="hero-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </a>
                  <a
                    href="#chapter-01"
                    className="hero-btn-secondary"
                  >
                    <span>Download for Mac</span>
                    <svg className="hero-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                  </a>
                </motion.div>
              </div>

              {/* SCROLL indicator — bottom center */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-neutral-500 font-semibold uppercase animate-bounce z-10">
                <span>SCROLL</span>
                <div className="w-px h-5 bg-gradient-to-b from-neutral-500 to-transparent" />
              </div>
            </section>


            {/* ── MACBOOK SCROLL SECTION ── */}
            <section className="relative w-full overflow-hidden bg-[#030303] py-0 flex flex-col items-center macbook-scroll-wrap">
              <PremiumBackground />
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
                  {/* DepthText — React Bits 3D extruded heading with pointer tracking */}
                  <div style={{ overflow: 'visible', marginBottom: '0.5em' }}>
                    <DepthText
                      text="What if you never ran out of the right words?"
                      layers={34}
                      depth={2.4}
                      faceColor="#f8fafc"
                      depthColor="#00ff7f"
                      tilt={7.5}
                      pointerTracking
                      smoothing={0.14}
                      perspective={900}
                      autoOrbit
                      orbitSpeed={0.35}
                      fontSize="clamp(2.2rem, 6.5vw, 5.5rem)"
                      fontWeight={900}
                      shadow
                    />
                  </div>
                </Reveal>
                <Reveal delay={0.1}>
                  {/* Premium Listening indicator — glassmorphic pill + sound wave bars */}
                  <div className="listening-indicator">
                    <div className="listening-dot-wrap">
                      <span className="listening-dot"></span>
                    </div>
                    <div className="listening-bars">
                      <span className="listening-bar"></span>
                      <span className="listening-bar"></span>
                      <span className="listening-bar"></span>
                      <span className="listening-bar"></span>
                      <span className="listening-bar"></span>
                    </div>
                    <span className="listening-text">Listening...</span>
                  </div>
                </Reveal>
              </div>
            </section>

            <section className="chapter-moment" id="chapter-02">
              <div className="container">
                <motion.div className="moment-content" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}>
                  <span className="section-label">CHAPTER 02 — THE MOMENT</span>
                  <LetterHoverHeading text={"A difficult question.\nA long silence."} className="section-title" />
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
                      <LetterHoverHeading
                        text={"Quietly, SneakAI\nAppears."}
                        className="section-title text-gradient"
                      />
                      <div className="understanding-visual-container">
                        <ActiveScannerDisplay />
                        <div className="visual-badge">
                          <span className="visual-badge-dot"></span>
                          <span className="visual-badge-text">ACTIVE SCANNER</span>
                        </div>
                      </div>
                    </div>
                  </Reveal>

                  {/* Cards: slow sequential slide-in from right — calm AI processing feel */}
                  <motion.div
                    className="glass-panels-container"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={{
                      hidden: {},
                      visible: { transition: { staggerChildren: 0.5, delayChildren: 0.3 } },
                    }}
                  >
                    {['Listening...', 'Reading screen...', 'Understanding context...', 'Thinking...'].map((text) => (
                      <MotionBorderGlow
                        key={text}
                        className="glass-panel"
                        backgroundColor="var(--bg-card)"
                        borderRadius={16}
                        variants={{
                          hidden: { opacity: 0, x: 80 },
                          visible: { opacity: 1, x: 0 },
                        }}
                        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                        whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.003 }}
                      >
                        <span className="panel-dot" aria-hidden="true"></span>
                        <span className="panel-text">{text}</span>
                      </MotionBorderGlow>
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
                  <h2 className="section-title text-gradient">Not paragraphs. Just confidence.</h2>
                </Reveal>
                <motion.div className="confidence-grid" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
                  {[
                    ['SUGGESTED RESPONSE', 'A clear, structured answer — written in your voice.'],
                    ['TALKING POINTS', 'Three things to mention, in order, without losing the thread.'],
                    ['CONTEXT', 'What the other side said, what they care about, what to ask next.'],
                  ].map(([header, desc], index) => (
                    <MotionBorderGlow
                      key={header}
                      className="confidence-card"
                      backgroundColor="var(--bg-card)"
                      borderRadius={20}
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
                    </MotionBorderGlow>
                  ))}
                </motion.div>
              </div>
            </section>

            <section className="chapter-possibility" id="chapter-05">
              <div className="possibility-glow" />
              <div className="container">
                <Reveal>
                  <span className="section-label">CHAPTER 05 — POSSIBILITY</span>
                </Reveal>
                <Reveal delay={0.05}>
                  <h2 className="section-title text-gradient">Same product. Every context.</h2>
                </Reveal>
                {(() => {
                  const cardsData = [
                    ['INTERVIEWS', 'Stay sharp through every question.'],
                    ['MEETINGS', 'Follow every thread, miss nothing.'],
                    ['CODING', 'Context-aware help, where you work.'],
                    ['PRESENTATIONS', 'Stay grounded, stay clear.'],
                    ['NEGOTIATIONS', 'Control the room, own the deal.'],
                  ];
                  return (
                    <div className="possibility-carousel-container">
                      <div className="possibility-carousel-track">
                        {[0, 1].map((groupIndex) => (
                          <div className="carousel-group" key={`group-${groupIndex}`} aria-hidden={groupIndex === 1 ? "true" : undefined}>
                            {cardsData.map(([header, title], index) => (
                              <div key={`${groupIndex}-${header}`} className="carousel-item-wrapper">
                                <MotionBorderGlow
                                  as="a"
                                  href="#interviews"
                                  className="possibility-card"
                                  backgroundColor="transparent"
                                  borderRadius={24}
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
                                </MotionBorderGlow>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </section>

            <section className="closing-statement" id="closing">
              <AmbientBackground variant="closing" />
              <div className="container">
                <Reveal>
                  <div className="closing-text-wrapper">
                    <h2 className="text-gradient">
                      <span>Think clearly.</span>
                      <span>Respond confidently.</span>
                      <span>Stay present.</span>
                    </h2>
                  </div>
                </Reveal>
              </div>
            </section>

            <section ref={stackSectionRef} className="whatis-section relative" id="what-is-sneakai" style={{ height: '150vh', position: 'relative', padding: '0' }}>
              <div 
                className="flex flex-col justify-center py-6"
                style={{
                  position: 'sticky',
                  top: '12vh',
                  minHeight: '84vh'
                }}
              >
                <div className="container">
                  <Reveal>
                    <div className="whatis-header" style={{ marginBottom: '2rem' }}>
                      <span className="section-label">WHAT IS SNEAKAI</span>
                      <h2 className="section-title text-gradient">SneakAI is an invisible desktop AI copilot.</h2>
                      <p className="whatis-paragraph" onMouseMove={(event) => handleParagraphMove(event, 'about')} onMouseLeave={() => handleParagraphLeave('about')} style={{ position: 'relative', overflow: 'hidden' }}>
                        <span className="spotlight-layer" style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${spotlight.about.x}px ${spotlight.about.y}px, rgba(255,255,255,0.18), transparent 28%)`, opacity: spotlight.about.opacity, pointerEvents: 'none', transition: 'opacity 0.2s ease' }} />
                        SneakAI (also written “Sneak AI”) is an invisible desktop AI copilot for macOS and Windows. It reads your screen, follows the conversation in real time, and gives you clear, structured answers during interviews, meetings, presentations, online tests, and coding — while staying hidden from screen recordings and shared screens. You bring your own AI provider key and pay with one-time credits or a lifetime license, so there are no subscriptions.
                      </p>
                    </div>
                  </Reveal>

                  <div className="features-stack-container" style={{ margin: '0 auto', height: '460px' }}>
                    {cardData.map(({ title, desc, subPoints, icon }, index) => {
                      const badgeNum = String(index + 1).padStart(2, '0');
                      const zIndex = 10 - index;

                      return (
                        <MotionBorderGlow
                          key={title}
                          className="stack-feature-card"
                          backgroundColor="transparent"
                          borderRadius={24}
                          style={{
                            zIndex,
                            opacity: cardTransforms[index].opacity,
                            y: cardTransforms[index].y,
                            scale: cardTransforms[index].scale
                          }}
                        >
                          <div className="card-left-col">
                            <span className="card-badge">{badgeNum}</span>
                            <h3 className="card-title">{title}</h3>
                            <p className="card-desc">{desc}</p>
                          </div>
                          <div className="card-center-col">
                            <div className="card-icon-container">
                              <div className="card-icon-inner">
                                {icon}
                              </div>
                            </div>
                          </div>
                          <div className="card-right-col">
                            <div className="card-sub-points">
                              {subPoints.map((point, idx) => (
                                <div key={idx} className="sub-point-item">
                                  <svg className="sub-point-bullet" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                  <span>{point}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </MotionBorderGlow>
                      );
                    })}
                  </div>

                  <Reveal>
                    <p className="whatis-footer-text">Available for macOS and Windows. Start with a low-cost trial, then continue with a one-time lifetime license or credit packs. Learn more on the <a href="#about">about page</a>, <a href="#pricing">pricing</a>, or <a href="#faq">FAQ</a>.</p>
                  </Reveal>
                </div>
              </div>
            </section>

            <section className="final-cta" id="get-started">
              <AmbientBackground variant="cta" />
              <div className="container">
                <Reveal>
                  <BorderGlow className="cta-box" backgroundColor="transparent" borderRadius={32}>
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
                  </BorderGlow>
                </Reveal>
              </div>
            </section>

            <footer>
              <div className="container">
                <div className="footer-top">
                  <div className="footer-brand-column">
                    <a href="#" className="footer-logo">
                      <img src={sneakaiLogo} alt="SneakAI Logo" className="logo-img-icon" />
                      <span>SneakAI</span><span className="logo-dot">.</span>
                    </a>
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
          </>
        )}
      </div>
    </LazyMotion>
  );
}

export default App;
