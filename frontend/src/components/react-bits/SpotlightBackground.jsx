import React from 'react';
import { motion } from 'framer-motion';

/**
 * SpotlightBackground — React Bits inspired subtle background spotlight & ambient mesh effect.
 * Stays in the background layer (pointer-events-none, z-0) to maintain 100% text readability.
 */
export default function SpotlightBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Primary Spotlight Glow */}
      <motion.div
        animate={{
          x: [0, 40, -30, 0],
          y: [0, -30, 40, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-24 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-blue-600/15 via-indigo-500/15 to-sky-400/10 rounded-full blur-3xl dark:from-blue-600/25 dark:via-indigo-500/20 dark:to-cyan-400/15 opacity-70 dark:opacity-80"
      />

      {/* Secondary Ambient Accent */}
      <motion.div
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 40, -30, 0],
          scale: [1, 0.9, 1.15, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-1/3 -right-20 w-[450px] h-[450px] bg-gradient-to-br from-indigo-500/10 via-blue-400/10 to-teal-400/10 rounded-full blur-3xl dark:from-indigo-600/20 dark:via-blue-500/15 dark:to-teal-500/15 opacity-60 dark:opacity-70"
      />

      {/* Subtle Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" 
      />
    </div>
  );
}
