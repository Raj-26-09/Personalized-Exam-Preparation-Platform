import React from 'react';
import CardFlip from '../kokonutui/CardFlip';

/**
 * AnimatedTimelineStep — 6-Step Workflow without entrance animations.
 */
export default function AnimatedTimelineStep({ steps }) {
  return (
    <div className="relative z-10">
      {/* 3 × 2 Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 relative z-10">
        {steps.map((step, idx) => (
          <div key={idx} className="h-full relative">
            <CardFlip
              num={step.num}
              label={step.label}
              icon={step.icon}
              title={step.title}
              description={step.desc}
              actionText={step.actionText || 'Start today'}
              actionLink={step.actionLink || '/exams'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}


