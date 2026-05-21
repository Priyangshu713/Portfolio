import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useMobileOptimizations } from '../hooks/useMobileOptimizations';

interface ScrollSqueezeProps {
  children: React.ReactNode;
  className?: string;
}

export const ScrollSqueeze: React.FC<ScrollSqueezeProps> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const mobilePerf = useMobileOptimizations();

  // Tracks scroll progress of the component relative to the viewport
  // Offset "start end" means: when the top of the element meets the bottom of the viewport (starts entering)
  // Offset "end start" means: when the bottom of the element meets the top of the viewport (completely exits)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // 3D Clock-Wheel Cylinder Projections:
  // - scaleY (vertical squeeze): squished to 0.86 at boundary edges (simulates curvature perspective foreshortening)
  // - scaleX (horizontal projection): slightly smaller (0.95) at boundary edges
  // - rotateX (3D horizontal tilt): tilted backward facing slightly up (25 deg) when entering,
  //   completely flat (0 deg) at center viewport, and tilted forward facing slightly down (-25 deg) when exiting.
  // - y: dynamic scrolling offsets to enhance circular entry/exit speed
  // - opacity: elegant fade in/out near viewport boundaries
  const scaleY = useTransform(scrollYProgress, [0, 0.5, 1], [0.86, 1, 0.86]);
  const scaleX = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.95]);
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [25, 0, -25]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [45, 0, -45]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.35, 1, 1, 0.35]);

  // Spring physics for butter-smooth updates that filter out minor scroll stutter
  const smoothScaleY = useSpring(scaleY, { stiffness: 70, damping: 18, mass: 0.6 });
  const smoothScaleX = useSpring(scaleX, { stiffness: 70, damping: 18, mass: 0.6 });
  const smoothRotateX = useSpring(rotateX, { stiffness: 70, damping: 18, mass: 0.6 });
  const smoothY = useSpring(y, { stiffness: 70, damping: 18, mass: 0.6 });
  const smoothOpacity = useSpring(opacity, { stiffness: 90, damping: 22 });

  // Performance Degradation Check: Bypasses 3D calculations entirely on low-end hardware or prefers-reduced-motion
  if (mobilePerf.reducedMotion || mobilePerf.deviceTier === 'low') {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        scaleY: smoothScaleY,
        scaleX: smoothScaleX,
        rotateX: smoothRotateX,
        y: smoothY,
        opacity: smoothOpacity,
        perspective: 1200,
        transformStyle: "preserve-3d",
        transformOrigin: "center center",
        willChange: "transform, opacity",
      }}
    >
      {children}
    </motion.div>
  );
};

export default ScrollSqueeze;
