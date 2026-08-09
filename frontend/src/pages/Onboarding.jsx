import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { mockSubjects } from '../data/mockSubjects';
import { mockTopics } from '../data/mockTopics';
import { mockAssessmentQuestions, calculateCategory } from '../data/mockAssessment';
import { 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  User, 
  BookOpen, 
  CheckSquare, 
  Brain, 
  Award, 
  Target, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  Search
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ProgressRing } from '../components/ui/ProgressRing';

export default function Onboarding() {
  const location = useLocation();
  const navigate = useNavigate();
  const { student, addToast, setPrepCategory } = useStudent();

  const getStepFromPath = (path) => {
    if (path.includes('/subjects')) return 2;
    if (path.includes('/topics')) return 3;
    if (path.includes('/assessment')) return 4;
    if (path.includes('/result')) return 5;
    return 1;
  };

  const [currentStep, setCurrentStep] = useState(() => getStepFromPath(location.pathname));

  // Step 1 Form State
  const [studentInfo, setStudentInfo] = useState({
    fullName: student?.full_name || student?.fullName || 'Alex Sharma',
    college: student?.college_name || student?.college || 'IIT Bombay',
    graduationYear: '2026',
    currentYear: '3rd Year',
    branch: 'Computer Science & Engineering',
    dailyStudyHours: 4,
    preparationDuration: 6,
    previousAttempt: false
  });

  // Step 2 Subjects Selection
  const [selectedSubjects, setSelectedSubjects] = useState(
    ['sub_os', 'sub_dbms', 'sub_cn', 'sub_prog', 'sub_algo', 'sub_math']
  );

  // Step 3 Topics Selection
  const [selectedTopics, setSelectedTopics] = useState(
    ['top_os_01', 'top_os_02', 'top_os_03', 'top_dbms_01', 'top_dbms_02', 'top_dbms_03', 'top_cn_01']
  );
  const [topicSearch, setTopicSearch] = useState('');

  // Step 4 Diagnostic Assessment Answers State
  const [questionIndex, setQuestionIndex] = useState(0);
  const [scores, setScores] = useState({});

  // Assessment Result State
  const [result, setResult] = useState(null);

  // Handlers
  const handleSubjectToggle = (id) => {
    setSelectedSubjects(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleTopicToggle = (id) => {
    setSelectedTopics(prev => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const handleAssessmentAnswer = (score) => {
    const q = mockAssessmentQuestions[questionIndex];
    setScores(prev => ({ ...prev, [q.id]: score }));
    if (questionIndex < mockAssessmentQuestions.length - 1) {
      setQuestionIndex(questionIndex + 1);
    } else {
      // Calculate final result
      const totalScore = Object.values({ ...scores, [q.id]: score }).reduce((a, b) => a + b, 0);
      const catObj = calculateCategory(totalScore, mockAssessmentQuestions.length);
      setResult(catObj);
      setPrepCategory(catObj.category);
      setCurrentStep(5);
    }
  };

  const steps = [
    { num: 1, label: 'Student Info' },
    { num: 2, label: 'Subjects' },
    { num: 3, label: 'Topics' },
    { num: 4, label: 'Assessment' },
    { num: 5, label: 'Result' }
  ];

  return (
    <div className="py-8 px-4 max-w-4xl mx-auto space-y-8">
      {/* Step Indicator Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <React.Fragment key={step.num}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  currentStep === step.num
                    ? 'bg-blue-600 text-white ring-4 ring-blue-500/20'
                    : currentStep > step.num
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>
                  {currentStep > step.num ? <CheckCircle2 className="w-5 h-5" /> : step.num}
                </div>
                <span className={`hidden md:inline text-xs font-semibold ${
                  currentStep === step.num ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400'
                }`}>
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 sm:mx-4 rounded-full ${
                  currentStep > step.num ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-800'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── STEP 1: STUDENT INFO ──────────────────────────────────── */}
      {currentStep === 1 && (
        <Card className="p-8 space-y-6">
          <div>
            <Badge variant="blue">STEP 1 OF 5</Badge>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Student Information</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tell us about your target timeline and study habits.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Current Academic Year</label>
              <select
                value={studentInfo.currentYear}
                onChange={e => setStudentInfo({ ...studentInfo, currentYear: e.target.value })}
                className="w-full p-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year / Final Year</option>
                <option>Graduated / Working Professional</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Engineering Branch</label>
              <select
                value={studentInfo.branch}
                onChange={e => setStudentInfo({ ...studentInfo, branch: e.target.value })}
                className="w-full p-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option>Computer Science & Engineering</option>
                <option>Information Technology</option>
                <option>Electronics & Communication</option>
                <option>Other Engineering Discipline</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Daily Study Target (Hours)</span>
              <span className="text-blue-600 font-bold">{studentInfo.dailyStudyHours} Hours / Day</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={studentInfo.dailyStudyHours}
              onChange={e => setStudentInfo({ ...studentInfo, dailyStudyHours: parseInt(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Previous GATE Attempt?</h4>
              <p className="text-[11px] text-slate-500">Have you written GATE Computer Science before?</p>
            </div>
            <button
              onClick={() => setStudentInfo({ ...studentInfo, previousAttempt: !studentInfo.previousAttempt })}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                studentInfo.previousAttempt
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {studentInfo.previousAttempt ? 'Yes' : 'No'}
            </button>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              variant="primary"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => {
                setOnboardingData({ ...onboardingData, studentInfo });
                setCurrentStep(2);
              }}
            >
              Continue to Subjects
            </Button>
          </div>
        </Card>
      )}

      {/* ── STEP 2: SUBJECT SELECTION ─────────────────────────────── */}
      {currentStep === 2 && (
        <Card className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="blue">STEP 2 OF 5</Badge>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Select GATE CSE Subjects</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Choose the subjects you plan to cover in your preparation.</p>
            </div>
            <span className="text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-full border border-blue-200 dark:border-blue-900">
              {selectedSubjects.length} Selected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mockSubjects.map(sub => {
              const isSelected = selectedSubjects.includes(sub.id);
              return (
                <div
                  key={sub.id}
                  onClick={() => handleSubjectToggle(sub.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 dark:border-blue-500 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{sub.name}</h4>
                    <p className="text-[11px] text-slate-500">{sub.topicCount} Topics • Weightage: {sub.weightagePercentage}%</p>
                  </div>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 dark:border-slate-700'
                  }`}>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" icon={ArrowLeft} onClick={() => setCurrentStep(1)}>Back</Button>
            <Button
              variant="primary"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => {
                if (selectedSubjects.length === 0) {
                  addToast('Please select at least 1 subject', 'warning');
                  return;
                }
                setOnboardingData({ ...onboardingData, selectedSubjects });
                setCurrentStep(3);
              }}
            >
              Continue to Topics
            </Button>
          </div>
        </Card>
      )}

      {/* ── STEP 3: TOPIC SELECTION ───────────────────────────────── */}
      {currentStep === 3 && (
        <Card className="p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Badge variant="blue">STEP 3 OF 5</Badge>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">Select Priority Topics</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Mark topics you want included in your diagnostic roadmap.</p>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search topics..."
                value={topicSearch}
                onChange={e => setTopicSearch(e.target.value)}
                className="pl-9 pr-4 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {mockTopics
              .filter(t => t.title.toLowerCase().includes(topicSearch.toLowerCase()) || t.subjectName.toLowerCase().includes(topicSearch.toLowerCase()))
              .map(topic => {
                const isSelected = selectedTopics.includes(topic.id);
                return (
                  <div
                    key={topic.id}
                    onClick={() => handleTopicToggle(topic.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 dark:border-blue-500'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">{topic.subjectName}</span>
                        <Badge size="sm" variant={topic.difficulty === 'Hard' ? 'amber' : 'blue'}>{topic.difficulty}</Badge>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{topic.title}</h4>
                      <p className="text-[11px] text-slate-500">Weightage: {topic.weightage} • Est. Time: {topic.estimatedMinutes}m</p>
                    </div>
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                      isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 dark:border-slate-700'
                    }`}>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" icon={ArrowLeft} onClick={() => setCurrentStep(2)}>Back</Button>
            <Button
              variant="primary"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => {
                setOnboardingData({ ...onboardingData, selectedTopics });
                setCurrentStep(4);
              }}
            >
              Start Diagnostic Assessment
            </Button>
          </div>
        </Card>
      )}

      {/* ── STEP 4: DIAGNOSTIC ASSESSMENT ───────────────────────── */}
      {currentStep === 4 && (
        <Card className="p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <Badge variant="amber">STEP 4 OF 5 — DIAGNOSTIC</Badge>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                Question {questionIndex + 1} of {mockAssessmentQuestions.length}
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {Math.round(((questionIndex + 1) / mockAssessmentQuestions.length) * 100)}% Complete
            </span>
          </div>

          <ProgressBar value={((questionIndex + 1) / mockAssessmentQuestions.length) * 100} color="amber" />

          {/* Question Card */}
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="blue">{mockAssessmentQuestions[questionIndex].subject}</Badge>
              <span className="text-xs text-slate-500 font-semibold">{mockAssessmentQuestions[questionIndex].topic}</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
              {mockAssessmentQuestions[questionIndex].question}
            </h3>
          </div>

          {/* 5-Level Familiarity Options */}
          <div className="space-y-3">
            {mockAssessmentQuestions[questionIndex].options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAssessmentAnswer(opt.score)}
                className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 text-xs font-medium text-slate-800 dark:text-slate-200 transition-all flex items-center justify-between group"
              >
                <span>{opt.label}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-1" />
              </button>
            ))}
          </div>

          <div className="flex justify-between pt-2">
            <Button
              variant="ghost"
              disabled={questionIndex === 0}
              onClick={() => setQuestionIndex(questionIndex - 1)}
            >
              Previous Question
            </Button>
          </div>
        </Card>
      )}

      {/* ── STEP 5: ASSESSMENT RESULT ────────────────────────────── */}
      {currentStep === 5 && result && (
        <Card className="p-8 text-center space-y-8 animate-fade-in">
          <div className="space-y-2">
            <Badge variant="green" size="md">DIAGNOSTIC COMPLETE</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Your Preparation Category</h2>
          </div>

          {/* Circular Score Result */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 max-w-md mx-auto space-y-3">
            <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight">{result.category}</span>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs leading-relaxed">{result.description}</p>
          </div>

          {/* Strengths & Focus Areas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-2">
              <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Your Strengths
              </h4>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pl-4 list-disc">
                <li>DBMS & Relational Algebra</li>
                <li>Basic Programming & C Syntax</li>
                <li>Digital Logic Gates & K-Maps</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-950 bg-amber-50/30 dark:bg-amber-950/20 space-y-2">
              <h4 className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-500" /> Priority Focus Areas
              </h4>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pl-4 list-disc">
                <li>Operating Systems Process Scheduling</li>
                <li>IPv4 Subnetting & CIDR Notation</li>
                <li>Graph Shortest Path Algorithms</li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="primary"
              size="lg"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/dashboard')}
              className="px-10"
            >
              View My Personalized Roadmap
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
