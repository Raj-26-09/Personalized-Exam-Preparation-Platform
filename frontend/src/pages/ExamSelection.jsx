import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { GraduationCap, CheckCircle2, ArrowRight, BookOpen, Layers, Sparkles, Lock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function ExamSelection() {
  const navigate = useNavigate();
  const { setSelectedExam, addToast } = useStudent();
  const [selectedId, setSelectedId] = useState('gate_cse');

  const exams = [
    {
      id: 'gate_cse',
      title: 'GATE CSE 2026',
      subtitle: 'Computer Science & Information Technology',
      category: 'Graduation / Competitive Exam',
      subjectsCount: 11,
      topicsCount: 75,
      difficulty: 'Hard',
      available: true,
      description: 'Comprehensive preparation path covering OS, DBMS, Networks, Data Structures, Algorithms, Theory of Computation, Compilers, Math, and COA.'
    },
    {
      id: 'gate_da',
      title: 'GATE Data Science & AI 2026',
      subtitle: 'Data Science & Artificial Intelligence',
      category: 'Graduation / Competitive Exam',
      subjectsCount: 8,
      topicsCount: 50,
      difficulty: 'Hard',
      available: false,
      description: 'Probability, Machine Learning, Python, Linear Algebra, AI Algorithms, and DBMS.'
    }
  ];

  const handleContinue = () => {
    const exam = exams.find(e => e.id === selectedId);
    if (!exam || !exam.available) {
      addToast('Selected exam is not available yet', 'warning');
      return;
    }
    setSelectedExam(exam);
    addToast('Exam path set to GATE CSE 2026!', 'success');
    navigate('/onboarding');
  };

  return (
    <div className="py-12 px-4 max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <Badge variant="blue" icon={Sparkles} size="md">PATH SELECTION</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Choose Your Path
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto">
          Select the examination you're preparing for to customize your diagnostic assessment and roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {exams.map(exam => {
          const isSelected = selectedId === exam.id;
          return (
            <Card
              key={exam.id}
              onClick={() => exam.available && setSelectedId(exam.id)}
              className={`relative cursor-pointer transition-all duration-200 border-2 p-6 flex flex-col justify-between space-y-6 ${
                isSelected
                  ? 'border-blue-600 dark:border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 shadow-xl ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-800 opacity-80 hover:opacity-100'
              } ${!exam.available ? 'cursor-not-allowed opacity-60' : ''}`}
            >
              {!exam.available && (
                <span className="absolute top-4 right-4 text-xs font-semibold text-slate-500 flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                  <Lock className="w-3 h-3" /> Coming Soon
                </span>
              )}

              {isSelected && (
                <div className="absolute top-4 right-4 text-blue-600 dark:text-blue-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              )}

              <div className="space-y-3">
                <Badge variant={exam.available ? "blue" : "slate"}>{exam.category}</Badge>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-600 text-white rounded-xl">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{exam.title}</h3>
                    <p className="text-xs text-slate-500">{exam.subtitle}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-2">
                  {exam.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">SUBJECTS</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{exam.subjectsCount} Core</strong>
                </div>
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">TOPICS</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{exam.topicsCount}+ Topics</strong>
                </div>
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">DIFFICULTY</span>
                  <strong className="text-amber-600 dark:text-amber-400 font-bold">{exam.difficulty}</strong>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-center pt-4">
        <Button
          variant="primary"
          size="lg"
          icon={ArrowRight}
          iconPosition="right"
          onClick={handleContinue}
          className="px-10"
        >
          Continue to Assessment
        </Button>
      </div>
    </div>
  );
}
