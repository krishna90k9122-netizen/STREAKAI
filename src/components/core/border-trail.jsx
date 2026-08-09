/**
 * BorderTrail — motion-primitives style animated border trail.
 * A glowing orb animates along the border of the parent element.
 * Parent MUST have: position: relative; overflow: hidden;
 */
import { motion } from 'framer-motion';

export function BorderTrail({
  className = '',
  size = 60,
  transition,
  delay,
  onAnimationComplete,
  style,
  wrapperStyle,
  color = 'rgba(0, 255, 127, 0.4)',
}) {
  const defaultTransition = {
    repeat: Infinity,
    duration: 4,
    ease: 'linear',
    delay: delay ?? 0,
  };

  const mergedTransition = { ...defaultTransition, ...transition };

  return (
    <div
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0, // Sit behind content
        borderRadius: 'inherit',
        ...wrapperStyle,
      }}
    >
      <motion.div
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color} 0%, transparent 60%)`,
          filter: 'blur(4px)',
          offsetPath: `rect(0px auto auto 0px round inherit)`,
          ...style,
        }}
        animate={{ offsetDistance: ['0%', '100%'] }}
        transition={mergedTransition}
        onAnimationComplete={onAnimationComplete}
      />
    </div>
  );
}
