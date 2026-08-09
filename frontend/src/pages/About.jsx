import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Layers, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Brain, BookOpen } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function About() {
  const navigate = useNavigate();

  const diffPoints = [
    { title: 'Personalized Learning Path', desc: 'No one-size-fits-all schedules. Recommendations update dynamically based on your quiz accuracy.' },
    { title: 'Structured Topic Hierarchy', desc: 'Topics are strictly ordered by prerequisites so you build solid mathematical & algorithmic fundamentals.' },
    { title: 'Weightage Prioritization', desc: 'Topics with highest GATE CSE mark frequency (like Normalization, Process Scheduling, CIDR) are highlighted.' },
    { title: 'Actionable Study Schedule', desc: 'Turns your roadmap directly into time-blocked study sessions for today and this week.' },
    { title: 'Measurable Progress', desc: 'Track exact syllabus completion percentages across all 11 GATE Computer Science subjects.' },
    { title: 'Data-Driven Insights', desc: 'Understand your study throughput, peak performance days, and accuracy distribution.' }
  ];

  return (
    <div className="py-10 px-4 max-w-5xl mx-auto space-y-16">
      {/* Page Header */}
      <div className="text-center space-y-4">
        <Badge variant="blue" icon={Sparkles} size="md">ABOUT THE PLATFORM</Badge>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Redefining How Students Prepare for GATE CSE
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          "Don't study everything blindly. Follow a preparation path designed around your current knowledge, strengths, weaknesses, and goals."
        </p>
      </div>

      {/* The Problem & Our Approach */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-l-4 border-l-rose-500 space-y-3">
          <Badge variant="red">THE PROBLEM</Badge>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Syllabus Overwhelm & Blind Preparation</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Students often prepare for competitive exams like GATE CSE by reading standard textbooks sequentially without knowing what topics to prioritize. This leads to wasted study hours on low-weightage topics while critical high-yield concepts remain unpracticed.
          </p>
        </Card>

        <Card className="border-l-4 border-l-emerald-500 space-y-3">
          <Badge variant="green">OUR APPROACH</Badge>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Adaptive Diagnostic & Smart Prioritization</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Exam Preparation Platform evaluates your current familiarity across core Computer Science subjects (OS, DBMS, Networks, Data Structures, Algorithms) and crafts a customized learning path that focuses your energy on weak high-weightage topics first.
          </p>
        </Card>
      </div>

      {/* What Makes It Different */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <Badge variant="purple">KEY DIFFERENTIATORS</Badge>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">What Makes Exam Preparation Platform Different</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {diffPoints.map((item, idx) => (
            <Card key={idx} hoverEffect className="space-y-2">
              <div className="p-2 w-fit rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-bold text-sm">
                0{idx + 1}
              </div>
              <h4 className="font-bold text-base text-slate-900 dark:text-white">{item.title}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-slate-900 text-white rounded-2xl p-8 text-center space-y-4">
        <h3 className="text-2xl font-bold">Ready to start your personalized preparation?</h3>
        <p className="text-sm text-slate-400">Select GATE CSE 2026 and complete your 3-minute diagnostic assessment.</p>
        <Button variant="primary" icon={ArrowRight} iconPosition="right" onClick={() => navigate('/exams')}>
          Choose Your Path Now
        </Button>
      </div>
    </div>
  );
}
