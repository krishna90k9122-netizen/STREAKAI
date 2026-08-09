/**
 * DepthText — React Bits style 3D extruded text
 * Multilayer text stacked in Z-space, pointer-tracked rotation, smooth lerp.
 */
import { useEffect, useRef, useState, useCallback } from 'react';

export default function DepthText({
  text = 'DepthText',
  layers = 34,
  depth = 2.4,
  faceColor = '#f8fafc',
  depthColor = '#7c3aed',
  tilt = 7.5,
  pointerTracking = false,
  smoothing = 0.14,
  perspective = 900,
  autoOrbit = false,
  orbitSpeed = 0.35,
  fontSize = 'clamp(3rem, 12vw, 7rem)',
  fontWeight = 900,
  shadow = false,
  className = '',
  style = {},
}) {
  const containerRef = useRef(null);
  const targetRot = useRef({ x: 0, y: 0 });
  const currentRot = useRef({ x: 0, y: 0 });
  const orbitAngle = useRef(0);
  const rafId = useRef(null);
  const [rot, setRot] = useState({ x: 0, y: 0 });

  // Pointer tracking handler — global so heading reacts even if cursor is outside
  const onMouseMove = useCallback((e) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Normalize to [-1, 1] with some extra reach outside the element
    const relX = Math.max(-1.5, Math.min(1.5, (e.clientX - cx) / (rect.width / 2)));
    const relY = Math.max(-1.5, Math.min(1.5, (e.clientY - cy) / (rect.height / 2)));
    targetRot.current = {
      x: -relY * tilt,
      y: relX * tilt,
    };
  }, [tilt]);

  useEffect(() => {
    if (pointerTracking) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }

    const tick = () => {
      // Auto-orbit when enabled
      if (autoOrbit) {
        orbitAngle.current += orbitSpeed * 0.012;
        targetRot.current = {
          x: Math.sin(orbitAngle.current * 0.6) * tilt * 0.45,
          y: Math.cos(orbitAngle.current) * tilt,
        };
      }

      // Smooth lerp toward target
      const lerpFactor = smoothing;
      currentRot.current.x += (targetRot.current.x - currentRot.current.x) * lerpFactor;
      currentRot.current.y += (targetRot.current.y - currentRot.current.y) * lerpFactor;

      setRot({ x: currentRot.current.x, y: currentRot.current.y });
      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);

    return () => {
      if (pointerTracking) window.removeEventListener('mousemove', onMouseMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [pointerTracking, autoOrbit, orbitSpeed, tilt, smoothing, onMouseMove]);

  // Build N layers — back (0) = depthColor, front (layers-1) = faceColor
  const zStep = depth / Math.max(layers - 1, 1);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        display: 'block',
        width: '100%',
        overflow: 'visible',
        userSelect: 'none',
        ...style,
      }}
    >
      <div
        style={{
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
          transformStyle: 'preserve-3d',
          display: 'block',
          width: '100%',
          position: 'relative',
        }}
      >
        {Array.from({ length: layers }, (_, i) => {
          const isFace = i === layers - 1;
          const zOffset = -(layers - 1 - i) * zStep; // front layer at z=0, back layers go negative
          // Interpolate color from depthColor (back) to faceColor (front)
          const t = i / (layers - 1);
          const color = isFace ? faceColor : depthColor;

          return (
            <div
              key={i}
              aria-hidden={!isFace}
              style={{
                position: i === 0 ? 'relative' : 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateZ(${zOffset}px)`,
                fontSize,
                fontWeight,
                lineHeight: 1.08,
                color,
                // Slightly fade depth layers so face pops
                opacity: isFace ? 1 : 0.7 + t * 0.3,
                pointerEvents: isFace ? 'auto' : 'none',
                textShadow: isFace && shadow
                  ? '0 4px 32px rgba(0,0,0,0.6)'
                  : 'none',
                // Break long text naturally
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                whiteSpace: 'normal',
              }}
            >
              {text}
            </div>
          );
        })}
      </div>
    </div>
  );
}
