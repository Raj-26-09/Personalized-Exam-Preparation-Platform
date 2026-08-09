import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';

/**
 * AnimatedTimelineStep — React Bits inspired sequence flow component for "How It Works".
 * Uses staggered fade-in + hover lift animations to clearly present the 4-step workflow sequence.
 */
export default function AnimatedTimelineStep({ steps }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.215, 0.61, 0.355, 1],
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative"
    >
      {/* Subtle Connecting Flow Indicator for Desktop */}
      <div className="hidden lg:block absolute top-1/2 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-blue-500/20 via-indigo-500/40 to-blue-500/20 -translate-y-6 pointer-events-none z-0" />

      {steps.map((step, idx) => (
        <motion.div key={idx} variants={itemVariants} className="relative z-10">
          <Card hoverEffect className="h-full space-y-3 p-6 flex flex-col justify-between border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                  {step.num}
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500/50 shadow-xs shadow-blue-500/50" />
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white">{step.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
