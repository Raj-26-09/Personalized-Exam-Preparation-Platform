import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  GraduationCap,
  Brain,
  Route,
  BookOpen,
  CalendarDays,
  TrendingUp,
  BarChart3,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

// Lazy-loaded React Bits & Kokonut UI components
const MoltenMetal = lazy(() => import('../components/react-bits/MoltenMetal'));
const AnimatedTimelineStep = lazy(() => import('../components/react-bits/AnimatedTimelineStep'));
const SpotlightCards = lazy(() => import('../components/kokonutui/SpotlightCards'));
import { Hero as LampHero } from '../components/ui/hero';

/**
 * Custom hook for Near-Viewport Detection.
 * Triggers loading when the target section approaches within the rootMargin buffer.
 */
function useNearViewport(rootMargin = '200px 0px') {
  const [shouldLoad, setShouldLoad] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (shouldLoad) return;
    const element = ref.current;
    if (!element) return;

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [shouldLoad, rootMargin]);

  return [ref, shouldLoad];
}

/**
 * Lightweight Skeleton Fallback for "Core Features" (Prevents Layout Shift)
 */
function FeatureCardsSkeleton({ features }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {features.map((f, idx) => {
        const Icon = f.icon;
        return (
          <div
            key={idx}
            className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 space-y-3 min-h-[150px]"
          >
            <div className="p-3 w-fit rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <Icon className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Lightweight Skeleton Fallback for "How It Works" (Prevents Layout Shift)
 */
function TimelineStepSkeleton({ steps }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {steps.map((step, idx) => (
        <div
          key={idx}
          className="p-6 rounded-2xl border border-[#1d3a47]/80 bg-[#0e1921]/90 space-y-3.5 min-h-[220px]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold text-[#BBBDBC] uppercase tracking-wider">{step.label}</span>
            <span className="text-xs font-mono font-bold text-[#536b78]">#{step.num}</span>
          </div>
          <h3 className="text-base font-bold text-[#F2F0EF]">{step.title}</h3>
          <p className="text-xs sm:text-[13px] text-[#BBBDBC] leading-relaxed">{step.desc}</p>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();

  // Viewport Observer Hooks for Lazy Preloading
  const [featuresRef, shouldLoadFeatures] = useNearViewport('200px 0px');
  const [howItWorksRef, shouldLoadHowItWorks] = useNearViewport('200px 0px');

  // 6 Core Features Data with Kokonut Spotlight colors
  const features = [
    {
      icon: Route,
      title: 'Personalized Learning Roadmap',
      desc: 'Build a structured preparation path based on the student\'s exam, subjects, topics, and current level.',
      color: '#38bdf8'
    },
    {
      icon: Sparkles,
      title: 'Topic Recommendations',
      desc: 'Identify relevant topics to focus on based on the student\'s preparation needs.',
      color: '#f472b6'
    },
    {
      icon: Brain,
      title: 'Adaptive Assessment',
      desc: 'Use topic-familiarity questions to understand the student\'s current preparation category.',
      color: '#a78bfa'
    },
    {
      icon: CalendarDays,
      title: 'Study Planner',
      desc: 'Organize preparation into a structured study plan with estimated hours and tasks.',
      color: '#34d399'
    },
    {
      icon: TrendingUp,
      title: 'Progress Tracking',
      desc: 'Monitor preparation progress, activity velocity, and completed syllabus topics.',
      color: '#60a5fa'
    },
    {
      icon: BarChart3,
      title: 'Learning Analytics',
      desc: 'Understand performance trends and identify areas requiring targeted revision.',
      color: '#f59e0b'
    }
  ];

  // 3 About Highlights Data with Kokonut Spotlight colors
  const aboutHighlights = [
    {
      icon: SlidersHorizontal,
      title: 'Tailored to You',
      desc: 'No generic study plans. Your preparation path is built around your exam, your subjects, and your current level — not a template.',
      color: '#a78bfa'
    },
    {
      icon: Route,
      title: 'Structured Roadmap',
      desc: 'Get a clear, step-by-step study roadmap with topic recommendations, priority sequencing, and a realistic daily study plan.',
      color: '#38bdf8'
    },
    {
      icon: TrendingUp,
      title: 'Track Your Progress',
      desc: 'Continuously monitor how far you\'ve come, what\'s been completed, and which areas still need your attention — all in one view.',
      color: '#34d399'
    }
  ];

  // 6-Step Streamlined EdTech Workflow Journey Data
  const steps = [
    {
      num: '01',
      label: '01 / GET STARTED',
      icon: GraduationCap,
      title: 'Choose Your Exam',
      desc: 'Select your target competitive exam to load its official syllabus, subjects, and topic weightage.',
      actionText: 'Explore Exams',
      actionLink: '/exams'
    },
    {
      num: '02',
      label: '02 / DIAGNOSTIC',
      icon: Brain,
      title: 'Assess Knowledge',
      desc: 'Take a focused diagnostic quiz to uncover your strengths, gaps, and baseline score.',
      actionText: 'Take Assessment',
      actionLink: '/assessment'
    },
    {
      num: '03',
      label: '03 / PERSONALIZE',
      icon: Route,
      title: 'Personalized Roadmap',
      desc: 'Get an adaptive study roadmap sequenced by topic prerequisites, difficulty, and scoring priority.',
      actionText: 'View Roadmap',
      actionLink: '/roadmap'
    },
    {
      num: '04',
      label: '04 / STUDY',
      icon: BookOpen,
      title: 'Curated Resources',
      desc: 'Access video lectures, high-yield notes, and practice materials matched to each topic.',
      actionText: 'Browse Resources',
      actionLink: '/resources'
    },
    {
      num: '05',
      label: '05 / SCHEDULE',
      icon: CalendarDays,
      title: 'Plan Preparation',
      desc: 'Turn your roadmap into an actionable daily study schedule with realistic completion targets.',
      actionText: 'Build Study Plan',
      actionLink: '/planner'
    },
    {
      num: '06',
      label: '06 / MONITOR',
      icon: TrendingUp,
      title: 'Track & Improve',
      desc: 'Monitor syllabus progress, revision velocity, and weak areas with real-time performance analytics.',
      actionText: 'View Analytics',
      actionLink: '/analytics'
    }
  ];

  const handleScrollToHowItWorks = () => {
    const element = document.getElementById('how-it-works');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartPreparation = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    navigate('/exams');
  };

  const heroColor1 = "#245F73";
  const heroColor2 = "#733E24";
  const heroColor3 = "#BBBDBC";

  return (
    <>
      {/* ── 2. HERO SECTION — Full viewport width ────────────────── */}
      <section id="home" className="relative min-h-[calc(100vh-80px)] overflow-hidden scroll-mt-24 flex items-center">
        {/* React Bits MoltenMetal WebGL Shader Background */}
        <div className="absolute inset-0 w-full h-full pointer-events-auto z-0 overflow-hidden rounded-3xl transition-opacity duration-500 opacity-45">
          <Suspense fallback={null}>
            <MoltenMetal
              color1={heroColor1}
              color2={heroColor2}
              color3={heroColor3}
              speed={0.35}
              scale={4}
              detail={3}
              glow={1.6}
              coreSize={0.1}
              swirl={1}
              fold={-0.2}
              blackPoint={0.05}
              brightness={1.3}
              colorMode="molten"
              grain
              grainIntensity={0.05}
              mouseInteraction
              mouseStrength={0.3}
              opacity={1}
            />
          </Suspense>
        </div>

        {/* Hero Content: Centered with max-width */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col items-center text-center">
          {/* Hero Content */}
          <div className="max-w-3xl space-y-5">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border shadow-md backdrop-blur-md transition-colors bg-zinc-900/90 text-[#64c4e3] border-[rgba(36,95,115,0.6)]"
            >
              <Sparkles className="w-4 h-4 text-[#64c4e3]" />
              <span>Personalized Exam Preparation</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Prepare Smarter.<br />
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(to right, #F2F0EF, #5bc0de, #d9885b)",
                }}
              >
                Learn What Matters.
              </span><br />
              Achieve More.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto text-zinc-300">
              Exam Preparation Platform helps students prepare for competitive exams through personalized learning paths, topic recommendations, structured study planning, and progress tracking based on their current preparation level.
            </p>

            <div className="flex flex-row items-center justify-center gap-4 pt-1">
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={handleStartPreparation}
                className="bg-[#245F73] hover:bg-[#1b4b5c] text-[#F2F0EF] border-0 shadow-lg shadow-[#245F73]/30"
              >
                Start Preparing
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleStartPreparation}
                className="border-zinc-700 text-[#F2F0EF] hover:bg-zinc-800"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section Divider: Hero to Features ── */}
      <div className="w-full border-t border-[#1d3a47]/80" />

      {/* ── 3. CORE FEATURES SECTION ──────────────────────────────── */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto w-full">
        <section ref={featuresRef} id="features" className="space-y-12 scroll-mt-24 relative z-10 min-h-[360px]">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <Badge variant="slate" size="md">PLATFORM CAPABILITIES</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Everything You Need for Structured Exam Preparation
            </h2>
            <p className="text-base text-zinc-400">
              Essential capabilities designed to guide your preparation from diagnosis to exam day.
            </p>
          </div>

          {/* Viewport Detection + React.lazy + Suspense */}
          {shouldLoadFeatures ? (
            <Suspense fallback={<FeatureCardsSkeleton features={features} />}>
              <SpotlightCards items={features} />
            </Suspense>
          ) : (
            <FeatureCardsSkeleton features={features} />
          )}
        </section>
      </div>

      {/* ── 4. HOW IT WORKS SECTION — FULL VIEWPORT WIDTH ────────────────── */}
      <section
        ref={howItWorksRef}
        id="how-it-works"
        className="w-full relative z-10 py-16 sm:py-24 overflow-x-hidden scroll-mt-24 border-y transition-colors duration-300 bg-[#080d12] border-[#1d3a47]/80 text-white"
        style={{ width: '100%', maxWidth: 'none' }}
      >
        {/* Centered Content Container */}
        <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-8 space-y-12 relative z-10">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <Badge variant="slate" size="md">WORKFLOW</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              How It Works
            </h2>
            <p className="text-base leading-relaxed text-zinc-400">
              A smarter way to prepare, built around your goals, knowledge, and progress.
            </p>
          </div>

          {/* 3 × 2 Card Grid with Kokonut UI 3D CardFlip */}
          {shouldLoadHowItWorks ? (
            <Suspense fallback={<TimelineStepSkeleton steps={steps} />}>
              <AnimatedTimelineStep steps={steps} />
            </Suspense>
          ) : (
            <TimelineStepSkeleton steps={steps} />
          )}
        </div>
      </section>

      {/* ── 5. ABOUT SECTION CONTAINER ─────────────────────────── */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto w-full">

        {/* ── 5. ABOUT THE PLATFORM SECTION ─────────────────────────── */}
        <section id="about" className="space-y-14 scroll-mt-24 relative z-10">
          {/* Header */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <Badge variant="slate" icon={Info} size="md">ABOUT THE PLATFORM</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              About Exam Preparation Platform
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
              Exam Preparation Platform is a personalized learning platform designed to help students prepare for competitive exams in a more structured and focused way. Instead of following the same preparation path as everyone else, students begin by selecting their target exam and providing information about their preparation. The platform uses their selected subjects, topics, and familiarity with concepts to understand where they should begin.
            </p>
          </div>

          {/* 3 highlight cards using Kokonut SpotlightCards */}
          <SpotlightCards items={aboutHighlights} className="grid-cols-1 md:grid-cols-3" />

          {/* Bottom quote */}
          <p className="text-center text-base font-semibold text-white max-w-2xl mx-auto border-t border-[#1d3a47]/80 pt-8">
            "Help students spend their preparation time on what matters most, follow a structured roadmap, and continuously track their progress."
          </p>
        </section>

      </div>

      {/* ── Section Divider: About to Final CTA ── */}
      <div className="w-full border-t border-[#1d3a47]/80" />

      {/* ── 7. FINAL CTA SECTION — FULL VIEWPORT WIDTH ─────────────── */}
      <LampHero
        title="Ready to Start Your Preparation?"
        subtitle="Choose your target competitive exam and start building a structured preparation path designed around your current level."
        actions={[
          {
            label: "Start Preparing",
            onClick: handleStartPreparation,
            variant: "default",
          },
          {
            label: "Explore Exams",
            href: "/exams",
            variant: "outline",
          },
        ]}
        titleClassName="text-3xl sm:text-5xl md:text-6xl font-extrabold"
        subtitleClassName="text-base sm:text-lg md:text-xl max-w-2xl text-zinc-400"
        actionsClassName="mt-6"
      />
    </>
  );
}
