import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const PremiumBackground = ({ className = "", interactive = true }) => {
  const reduceMotion = useReducedMotion();
  const [mouse, setMouse] = useState({ x: 50, y: 40 });

  useEffect(() => {
    if (!interactive || reduceMotion) return;
    const onMove = (e) => {
      setMouse({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [interactive, reduceMotion]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden
      style={{ zIndex: 0 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#030303] via-[#08080c] to-[#030303]" />

      {!reduceMotion && (
        <>
          <div className="premium-blob premium-blob-1" />
          <div className="premium-blob premium-blob-2" />
          <div className="premium-blob premium-blob-3" />
          <div className="premium-blob premium-blob-4" />
          <div className="premium-vignette" />
          <div className="premium-tiny-circle premium-tiny-circle-1" />
          <div className="premium-tiny-circle premium-tiny-circle-2" />
          <div className="premium-tiny-circle premium-tiny-circle-3" />
          <div className="premium-grid" />
          <div className="premium-stars" />
          <div className="premium-particles" />
        </>
      )}

      {interactive && !reduceMotion && (
        <div
          className="premium-mouse-light absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle 350px at ${mouse.x}% ${mouse.y}%, rgba(0, 255, 127, 0.04), rgba(0, 114, 255, 0.02) 45%, transparent 70%)`,
          }}
        />
      )}

      <style>{`
        .premium-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(85px);
          opacity: 0.65;
          will-change: transform;
        }
        .premium-blob-1 {
          width: min(500px, 75vw);
          height: min(500px, 75vw);
          top: 10%;
          left: -10%;
          background: radial-gradient(circle, rgba(0, 255, 127, 0.72) 0%, rgba(0, 185, 129, 0.16) 50%, transparent 70%);
          animation: blob-float-1 20s ease-in-out infinite;
        }
        .premium-blob-2 {
          width: min(450px, 65vw);
          height: min(450px, 65vw);
          bottom: 10%;
          right: -5%;
          background: radial-gradient(circle, rgba(0, 114, 255, 0.58) 0%, rgba(0, 255, 127, 0.14) 50%, transparent 70%);
          animation: blob-float-2 24s ease-in-out infinite;
        }
        .premium-blob-3 {
          position: absolute;
          border-radius: 50%;
          width: min(240px, 40vw);
          height: min(240px, 40vw);
          top: 30%;
          right: 20%;
          background: radial-gradient(circle, rgba(0, 255, 127, 0.5) 0%, rgba(0, 255, 127, 0.1) 50%, transparent 70%);
          filter: blur(50px);
          animation: bokeh-drift-1 30s ease-in-out infinite alternate;
        }
        .premium-blob-4 {
          position: absolute;
          border-radius: 50%;
          width: min(280px, 45vw);
          height: min(280px, 45vw);
          bottom: 25%;
          left: 15%;
          background: radial-gradient(circle, rgba(0, 114, 255, 0.44) 0%, rgba(0, 114, 255, 0.08) 50%, transparent 70%);
          filter: blur(65px);
          animation: bokeh-drift-2 26s ease-in-out infinite alternate;
        }
        .premium-vignette {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, transparent 30%, rgba(3, 3, 3, 0.8) 95%);
          z-index: 2;
          pointer-events: none;
        }
        .premium-tiny-circle {
          position: absolute;
          border-radius: 50%;
          border: 1.5px solid rgba(0, 255, 127, 0.55);
          box-shadow: 0 0 10px rgba(0, 255, 127, 0.25);
          animation: float-tiny-circle 12s ease-in-out infinite;
        }
        .premium-tiny-circle-1 { width: 18px; height: 18px; top: 15%; left: 25%; animation-delay: 0s; }
        .premium-tiny-circle-2 { width: 14px; height: 14px; top: 55%; right: 15%; animation-delay: -3s; }
        .premium-tiny-circle-3 { width: 16px; height: 16px; bottom: 20%; left: 35%; animation-delay: -6s; }
        
        .premium-grid {
          position: absolute;
          inset: 0;
          background-image: linear-gradient(rgba(0, 255, 127, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 127, 0.08) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(circle at center, black 30%, transparent 75%);
          -webkit-mask-image: radial-gradient(circle at center, black 30%, transparent 75%);
          animation: grid-drift 45s linear infinite;
          opacity: 0.85;
        }
        .premium-stars {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(5.5px 5.5px at 18% 28%, rgba(255, 255, 255, 1.0), transparent),
            radial-gradient(4.8px 4.8px at 52% 62%, rgba(255, 255, 255, 0.95), transparent),
            radial-gradient(6.5px 6.5px at 78% 22%, rgba(255, 255, 255, 1.0), transparent),
            radial-gradient(4.8px 4.8px at 32% 78%, rgba(255, 255, 255, 0.9), transparent),
            radial-gradient(5.5px 5.5px at 82% 48%, rgba(0, 255, 127, 1.0), transparent);
          animation: stars-twinkle 8s ease-in-out infinite alternate;
        }
        .premium-particles {
          position: absolute;
          inset: 0;
          background-image: 
            radial-gradient(8px 8px at 10% 90%, rgba(255, 255, 255, 1.0), transparent),
            radial-gradient(9px 9px at 30% 85%, rgba(0, 255, 127, 0.95), transparent),
            radial-gradient(7.5px 7.5px at 50% 95%, rgba(255, 255, 255, 0.95), transparent),
            radial-gradient(11px 11px at 70% 80%, rgba(0, 114, 255, 0.95), transparent),
            radial-gradient(9px 9px at 90% 88%, rgba(255, 255, 255, 1.0), transparent),
            radial-gradient(9px 9px at 20% 55%, rgba(0, 255, 127, 0.95), transparent),
            radial-gradient(7.5px 7.5px at 60% 45%, rgba(255, 255, 255, 1.0), transparent),
            radial-gradient(9px 9px at 80% 50%, rgba(0, 114, 255, 0.95), transparent);
          animation: particles-float-up 20s linear infinite;
          opacity: 1.0;
          will-change: transform;
        }
        @keyframes blob-float-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(4%, 5%) scale(1.03); }
        }
        @keyframes blob-float-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-4%, 4%) scale(1.03); }
        }
        @keyframes bokeh-drift-1 {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-25px, 35px) scale(1.06); }
          100% { transform: translate(15px, -15px) scale(0.95); }
        }
        @keyframes bokeh-drift-2 {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(35px, -25px) scale(0.97); }
          100% { transform: translate(-10px, 20px) scale(1.03); }
        }
        @keyframes float-tiny-circle {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.35; }
          50% { transform: translateY(-10px) scale(1.08); opacity: 0.75; }
        }
        @keyframes grid-drift {
          from { transform: translateY(0); }
          to { transform: translateY(60px); }
        }
        @keyframes stars-twinkle {
          from { opacity: 0.4; }
          to { opacity: 1; }
        }
        @keyframes particles-float-up {
          from { transform: translateY(0); }
          to { transform: translateY(-300px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .premium-blob, .premium-tiny-circle,
          .premium-grid, .premium-stars, .premium-particles {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PremiumBackground;
