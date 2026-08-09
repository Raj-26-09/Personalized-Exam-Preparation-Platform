import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Brain,
  Route,
  CalendarDays,
  TrendingUp,
  BarChart3,
  Code2,
  Server,
  Database,
  GitBranch,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

// Lazy-loaded React Bits components (preloaded on near-viewport or hero mount)
const MoltenMetal = lazy(() => import('../components/react-bits/MoltenMetal'));
const AnimatedTimelineStep = lazy(() => import('../components/react-bits/AnimatedTimelineStep'));
const SpotlightCard = lazy(() => import('../components/react-bits/SpotlightCard'));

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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {steps.map((step, idx) => (
        <div
          key={idx}
          className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 space-y-3 min-h-[160px]"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{step.num}</span>
            <div className="w-2 h-2 rounded-full bg-slate-400/60" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{step.title}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{step.desc}</p>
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

  // 6 Core Features Data
  const features = [
    {
      icon: Route,
      title: 'Personalized Learning Roadmap',
      desc: 'Build a structured preparation path based on the student\'s exam, subjects, topics, and current level.'
    },
    {
      icon: Sparkles,
      title: 'Topic Recommendations',
      desc: 'Identify relevant topics to focus on based on the student\'s preparation needs.'
    },
    {
      icon: Brain,
      title: 'Adaptive Assessment',
      desc: 'Use topic-familiarity questions to understand the student\'s current preparation category.'
    },
    {
      icon: CalendarDays,
      title: 'Study Planner',
      desc: 'Organize preparation into a structured study plan.'
    },
    {
      icon: TrendingUp,
      title: 'Progress Tracking',
      desc: 'Monitor preparation progress and completed topics.'
    },
    {
      icon: BarChart3,
      title: 'Learning Analytics',
      desc: 'Understand progress and identify areas requiring more attention.'
    }
  ];

  // 4-Step Workflow Data
  const steps = [
    {
      num: '01',
      title: 'Choose Your Exam',
      desc: 'Select the exam you are preparing for.'
    },
    {
      num: '02',
      title: 'Tell Us About Yourself',
      desc: 'Provide your preparation details and select subjects and topics.'
    },
    {
      num: '03',
      title: 'Discover Your Preparation Level',
      desc: 'Answer topic-familiarity questions to help the platform understand your current level.'
    },
    {
      num: '04',
      title: 'Get Your Personalized Plan',
      desc: 'Receive a structured preparation path with recommendations and progress tracking.'
    }
  ];

  // Verified Technology Stack Data (Genuinely used in project)
  const techCategories = [
    {
      icon: Code2,
      category: 'Frontend',
      techs: ['React', 'Vite', 'Tailwind CSS', 'React Router', 'Lucide React', 'Framer Motion / React Bits']
    },
    {
      icon: Server,
      category: 'Backend',
      techs: ['Python', 'FastAPI', 'SQLAlchemy', 'Alembic']
    },
    {
      icon: Database,
      category: 'Database & Data',
      techs: ['PostgreSQL', 'Curriculum / Question Data']
    },
    {
      icon: GitBranch,
      category: 'Development',
      techs: ['REST APIs', 'Git / GitHub']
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

  return (
    <>
      {/* ── 2. HERO SECTION — Full viewport width ────────────────── */}
      <section id="home" className="relative min-h-[calc(100vh-80px)] overflow-hidden scroll-mt-24 flex items-center">
        {/* React Bits MoltenMetal WebGL Shader Background */}
        <div className="absolute inset-0 w-full h-full pointer-events-auto z-0 opacity-40 dark:opacity-50 overflow-hidden rounded-3xl">
          <Suspense fallback={null}>
            <MoltenMetal
              color1="#22d3ee"
              color2="#818cf8"
              color3="#FFFFFF"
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
            <Badge variant="slate" icon={Sparkles} size="md">
              Personalized Exam Preparation
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1]">
              Prepare Smarter.<br />
              <span className="text-slate-600 dark:text-slate-300">Learn What Matters.</span><br />
              Achieve More.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Exam Preparation Platform helps students prepare for competitive exams through personalized learning paths, topic recommendations, structured study planning, and progress tracking based on their current preparation level.
            </p>

            <div className="flex flex-row items-center justify-center gap-4 pt-1">
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={handleStartPreparation}
              >
                Start Preparing
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleScrollToHowItWorks}
              >
                How It Works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Remaining sections: contained in max-w-7xl */}
      <div className="relative space-y-24 sm:space-y-32 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">

      {/* ── 3. CORE FEATURES SECTION ──────────────────────────────── */}
      <section ref={featuresRef} id="features" className="space-y-12 scroll-mt-24 relative z-10 min-h-[360px]">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="slate" size="md">PLATFORM CAPABILITIES</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Everything You Need for Structured Exam Preparation
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base">
            Essential capabilities designed to guide your preparation from diagnosis to exam day.
          </p>
        </div>

        {/* Viewport Detection + React.lazy + Suspense */}
        {shouldLoadFeatures ? (
          <Suspense fallback={<FeatureCardsSkeleton features={features} />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, idx) => {
                const Icon = f.icon;
                return (
                  <SpotlightCard key={idx} className="space-y-3">
                    <div className="p-3 w-fit rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                  </SpotlightCard>
                );
              })}
            </div>
          </Suspense>
        ) : (
          <FeatureCardsSkeleton features={features} />
        )}
      </section>

      <hr className="border-t border-slate-200 dark:border-white/10" />

      {/* ── 4. HOW IT WORKS SECTION ────────────────────────────────── */}
      <section ref={howItWorksRef} id="how-it-works" className="space-y-12 scroll-mt-24 relative z-10 min-h-[300px]">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="slate" size="md">WORKFLOW</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How It Works
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base">
            Four simple steps to turn your target exam into a structured, achievable study plan.
          </p>
        </div>

        {/* Viewport Detection + React.lazy + Suspense */}
        {shouldLoadHowItWorks ? (
          <Suspense fallback={<TimelineStepSkeleton steps={steps} />}>
            <AnimatedTimelineStep steps={steps} />
          </Suspense>
        ) : (
          <TimelineStepSkeleton steps={steps} />
        )}
      </section>

      <hr className="border-t border-slate-200 dark:border-white/10" />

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

        {/* 3 highlight cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5 text-slate-700 dark:text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tailored to You</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              No generic study plans. Your preparation path is built around your exam, your subjects, and your current level — not a template.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-black dark:bg-white space-y-3 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-white/10 dark:bg-black/10 flex items-center justify-center">
              <Route className="w-5 h-5 text-white dark:text-black" />
            </div>
            <h3 className="text-lg font-bold text-white dark:text-black">Structured Roadmap</h3>
            <p className="text-sm text-slate-300 dark:text-slate-700 leading-relaxed">
              Get a clear, step-by-step study roadmap with topic recommendations, priority sequencing, and a realistic daily study plan.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-slate-700 dark:text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Track Your Progress</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Continuously monitor how far you've come, what's been completed, and which areas still need your attention — all in one view.
            </p>
          </div>
        </div>

        {/* Bottom quote */}
        <p className="text-center text-base font-semibold text-slate-900 dark:text-white max-w-2xl mx-auto border-t border-slate-200 dark:border-slate-800 pt-8">
          "Help students spend their preparation time on what matters most, follow a structured roadmap, and continuously track their progress."
        </p>

      </section>

      <hr className="border-t border-slate-200 dark:border-white/10" />

      {/* ── 6. TECHNOLOGY STACK SECTION ───────────────────────────── */}
      <section id="technology" className="space-y-12 relative z-10 scroll-mt-24">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="slate" size="md">ENGINEERING</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Built With Modern Technology
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base">
            The platform combines a modern frontend, high-performance backend services, structured data management, and reusable components to provide a reliable preparation experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {techCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Card key={idx} className="p-6 space-y-4 border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{cat.category}</h3>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {cat.techs.map((tech, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <hr className="border-t border-slate-200 dark:border-white/10" />

      {/* ── 7. FINAL CTA SECTION ───────────────────────────────────── */}
      <section className="relative z-10 bg-black dark:bg-slate-900 text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-xl border border-slate-800">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
          Ready to Start Your Preparation?
        </h2>
        <p className="text-slate-400 max-w-xl mx-auto text-base sm:text-lg">
          Choose your exam and start building a preparation path designed around your current level.
        </p>
        <div className="pt-2">
          <Button
            variant="secondary"
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            onClick={handleStartPreparation}
            className="bg-white text-black hover:bg-slate-100 shadow-xl border-none font-bold"
          >
            Start Preparing
          </Button>
        </div>
      </section>

    </div>
    </>
  );
}
