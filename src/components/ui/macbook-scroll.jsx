import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

export function MacbookScroll({ title, badge, src, showGradient = true, isHero = false, background }) {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: isHero ? ['start start', 'end start'] : ['start end', 'center start'],
  });

  const scale = useTransform(scrollYProgress, [0, 0.28, 0.7], [0.88, 0.98, 1]);
  const y = useTransform(scrollYProgress, [0, 0.3, 1], [140, 54, 0]);
  const rotateX = useTransform(scrollYProgress, [0, 0.35], [18, 0]);
  const rotate = useTransform(scrollYProgress, [0, 0.8], [4.5, 0]);
  const opacity = isHero
    ? useTransform(scrollYProgress, [0, 0.6], [1, 0.8])
    : useTransform(scrollYProgress, [0.1, 0.3], [0, 1]);

  return (
    <section className={`macbook-scroll-section ${isHero ? 'is-hero' : ''}`} ref={sectionRef}>
      {background}
      <div className="macbook-scroll-backdrop" aria-hidden="true">
        <div className="macbook-scroll-glow" />
        <div className="macbook-scroll-particles">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} className={`macbook-scroll-particle particle-${index + 1}`} />
          ))}
        </div>
      </div>

      <div className="macbook-scroll-stage">
        <div className="macbook-scroll-copy">
          {title}
          {badge ? <div className="macbook-scroll-badge">{badge}</div> : null}
        </div>
        <motion.div
          className="macbook-scroll-card"
          style={{
            scale: shouldReduceMotion ? 1 : scale,
            y: shouldReduceMotion ? 0 : y,
            rotateX: shouldReduceMotion ? 0 : rotateX,
            rotate: shouldReduceMotion ? 0 : rotate,
            opacity: shouldReduceMotion ? 1 : opacity,
          }}
          initial={{
            opacity: isHero ? 1 : 0,
            y: isHero ? 140 : 84,
            scale: isHero ? 0.88 : 0.92,
            rotateX: isHero ? 18 : 18,
            rotate: isHero ? 4.5 : 4.5
          }}
          transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="macbook-scroll-shell">
            <div className="macbook-scroll-bezel">
              <div className="macbook-scroll-status-bar">
                <span />
                <span />
                <span />
              </div>
              <div className="macbook-scroll-screen">
                <img src={src} alt="SneakAI screen" className="macbook-scroll-image" />
                {showGradient ? <div className="macbook-scroll-screen-gradient" /> : null}
              </div>
            </div>
            <div className="macbook-scroll-base" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
