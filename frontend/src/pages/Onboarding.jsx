import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudent } from '../context/StudentContext';
import { curriculumService, assessmentService } from '../services/api';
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
  Search,
  Bot,
  Loader2,
  RefreshCw,
  X
} from 'lucide-react';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ProgressRing } from '../components/ui/ProgressRing';
import { Checkbox } from '@heroui/react';

function normalizeSubject(subject) {
  const id = subject.subject_id || subject.id;
  return {
    ...subject,
    id,
    subject_id: id,
    name: subject.name || 'Subject',
    description: subject.description || 'Curriculum subject',
  };
}

function normalizeTopic(topic, subject) {
  const id = topic.topic_id || topic.id;
  return {
    ...topic,
    id,
    topic_id: id,
    subjectId: subject.id,
    subjectName: subject.name,
    title: topic.name || topic.title || 'Topic',
    name: topic.name || topic.title || 'Topic',
    difficulty: topic.difficulty || 'Curriculum',
    weightage: topic.weightage || 'Not specified',
    estimatedMinutes: topic.estimated_hours ? Math.round(topic.estimated_hours * 60) : '—',
  };
}

function formatMessageTime(timestamp) {
  if (!timestamp) {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const date = new Date(timestamp);
  return isNaN(date.getTime()) 
    ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function renderMessageText(text) {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold text-[#64c4e3]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i} className="italic text-[#BBBDBC]">{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

export default function Onboarding() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    student,
    selectedExam,
    setSelectedExam,
    addToast,
    setPrepCategory,
    onboardingData,
    setOnboardingData,
  } = useStudent();

  const getStepFromPath = (path) => {
    if (path.includes('/subjects')) return 2;
    if (path.includes('/topics')) return 3;
    if (path.includes('/assessment')) return 4;
    if (path.includes('/result')) return 5;
    return 1;
  };

  const [currentStep, setCurrentStep] = useState(() => getStepFromPath(location.pathname));

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [currentStep]);

  const [studentInfo, setStudentInfo] = useState({
    fullName: student?.full_name || student?.fullName || '',
    college: student?.college_name || student?.college || '',
    graduationYear: '2026',
    currentYear: '3rd Year',
    branch: 'Computer Science & Engineering',
    dailyStudyHours: 4,
    preparationDuration: 6,
    previousAttempt: false
  });

  useEffect(() => {
    if (student) {
      setStudentInfo(prev => ({
        ...prev,
        fullName: prev.fullName || student.full_name || student.fullName || '',
        college: prev.college || student.college_name || student.college || ''
      }));
    }
  }, [student]);

  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState(() => onboardingData?.selectedSubjects || []);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [subjectsError, setSubjectsError] = useState('');

  const [topics, setTopics] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState(() => onboardingData?.selectedTopicIds || onboardingData?.selectedTopics?.map(t => typeof t === 'object' ? (t.id || t.topic_id) : t) || []);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [topicsError, setTopicsError] = useState('');
  const [topicSearch, setTopicSearch] = useState('');

  const [diagnosticLoading, setDiagnosticLoading] = useState(false);
  const [diagnosticError, setDiagnosticError] = useState('');
  const [diagnosticSessionId, setDiagnosticSessionId] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(6);
  const [selectedKnowledgeLevel, setSelectedKnowledgeLevel] = useState('basic');
  const [isSubmittingTurn, setIsSubmittingTurn] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const [result, setResult] = useState(null);

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const selectedExamId = selectedExam?.exam_id || selectedExam?.id;
  const studentName = student?.full_name || student?.fullName || studentInfo.fullName || 'Student';

  useEffect(() => {
    let isActive = true;

    async function loadSubjects() {
      setSubjectsLoading(true);
      setSubjectsError('');
      try {
        let activeExamId = selectedExamId;
        if (!activeExamId) {
          const exams = await curriculumService.getExams();
          if (Array.isArray(exams) && exams.length > 0) {
            activeExamId = exams[0].id || exams[0].exam_id;
            if (setSelectedExam) setSelectedExam(exams[0]);
          }
        }

        if (!activeExamId) {
          setSubjects([]);
          setSelectedSubjects([]);
          setSubjectsError('Choose an exam before selecting subjects.');
          return;
        }

        let records;
        try {
          records = await curriculumService.getSubjects(activeExamId);
        } catch (initialErr) {
          // If the cached exam ID does not match current backend DB, query available exams
          const exams = await curriculumService.getExams();
          if (Array.isArray(exams) && exams.length > 0) {
            const validExam = exams[0];
            activeExamId = validExam.id || validExam.exam_id;
            if (setSelectedExam) setSelectedExam(validExam);
            records = await curriculumService.getSubjects(activeExamId);
          } else {
            throw initialErr;
          }
        }

        if (!isActive) return;
        const list = Array.isArray(records) ? records : [];
        const nextSubjects = list.map(normalizeSubject);
        setSubjects(nextSubjects);
        setSelectedSubjects((current) => {
          if (current && current.length > 0) {
            const filtered = current.filter((id) => nextSubjects.some((subject) => subject.id === id));
            return filtered.length > 0 ? filtered : nextSubjects.slice(0, 3).map(s => s.id);
          }
          return nextSubjects.slice(0, 3).map(s => s.id);
        });
      } catch (requestError) {
        if (!isActive) return;
        const message = requestError.message || 'Unable to load subjects.';
        setSubjectsError(message);
        addToast(message, 'error');
      } finally {
        if (isActive) setSubjectsLoading(false);
      }
    }

    loadSubjects();
    return () => {
      isActive = false;
    };
  }, [selectedExamId]);

  useEffect(() => {
    let isActive = true;

    async function loadTopics() {
      if (!selectedExamId || selectedSubjects.length === 0) {
        setTopics([]);
        setSelectedTopics([]);
        setTopicsError(selectedSubjects.length === 0 ? 'Choose at least one subject to view topics.' : '');
        return;
      }

      setTopicsLoading(true);
      setTopicsError('');
      try {
        const promises = selectedSubjects.map((subjectId) =>
          curriculumService.getTopics(subjectId)
        );
        const resultsArray = await Promise.all(promises);
        if (!isActive) return;

        const flattened = [];
        resultsArray.forEach((subjectTopics, index) => {
          const subjectId = selectedSubjects[index];
          const subject = subjects.find((entry) => entry.id === subjectId) || { id: subjectId, name: 'Subject' };
          const list = Array.isArray(subjectTopics) ? subjectTopics : [];
          list.forEach((topic) => flattened.push(normalizeTopic(topic, subject)));
        });

        setTopics(flattened);
        setSelectedTopics((current) => current.filter((id) => flattened.some((topic) => topic.id === id)));
      } catch (requestError) {
        if (!isActive) return;
        const message = requestError.message || 'Unable to load topics.';
        setTopicsError(message);
        addToast(message, 'error');
      } finally {
        if (isActive) setTopicsLoading(false);
      }
    }

    loadTopics();
    return () => {
      isActive = false;
    };
  }, [selectedExamId, selectedSubjects, subjects]);

  useEffect(() => {
    if (currentStep === 4 && !diagnosticSessionId && !diagnosticLoading && selectedTopics.length > 0) {
      initDynamicDiagnostic();
    }
  }, [currentStep, selectedTopics]);

  const initDynamicDiagnostic = async () => {
    setDiagnosticLoading(true);
    setDiagnosticError('');
    try {
      const res = await assessmentService.generateDiagnostic({
        exam_id: selectedExamId,
        topic_ids: selectedTopics
      });
      if (res && res.session_id) {
        setDiagnosticSessionId(res.session_id);
        setTotalQuestions(res.total_questions || 6);
        setQuestionIndex(res.current_question_index || 0);
        setCurrentQuestion(res.question);
        
        const now = new Date().toISOString();
        const initialMessages = [
          {
            id: 'init-msg',
            sender: 'ai',
            content: res.initial_message?.content || `Welcome! I've prepared a personalized diagnostic assessment for your selected topics. Let's begin.`,
            text: res.initial_message?.content || `Welcome! I've prepared a personalized diagnostic assessment for your selected topics. Let's begin.`,
            timestamp: res.initial_message?.created_at || now
          }
        ];

        if (res.question) {
          const qText = res.question.question || 'How would you rate your understanding of this topic?';
          const subName = res.question.subject_name || 'Curriculum';
          const topName = res.question.topic_name || 'Topic';
          initialMessages.push({
            id: `q-${res.question.id || 0}`,
            sender: 'ai',
            content: `**Question 1 (${subName} • ${topName})**:\n${qText}\n\n*Select your familiarity level below to proceed.*`,
            text: `Question 1 (${subName} • ${topName}):\n${qText}`,
            timestamp: now
          });
        }

        setChatHistory(initialMessages);
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Unable to generate dynamic diagnostic. Please try again.';
      setDiagnosticError(msg);
      addToast(msg, 'error');
    } finally {
      setDiagnosticLoading(false);
    }
  };

  const handleContinueTurn = async () => {
    if (!diagnosticSessionId || !currentQuestion || isSubmittingTurn) return;

    const currentOption = currentQuestion.options?.find(o => o.value === selectedKnowledgeLevel) || {
      label: selectedKnowledgeLevel,
      value: selectedKnowledgeLevel
    };

    const now = new Date().toISOString();
    const studentMsg = {
      id: `student-${Date.now()}`,
      sender: 'student',
      content: currentOption.label,
      text: currentOption.label,
      knowledgeLevel: selectedKnowledgeLevel,
      timestamp: now
    };

    setChatHistory(prev => [...prev, studentMsg]);
    setIsSubmittingTurn(true);
    setIsAiThinking(true);

    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);

    try {
      const res = await assessmentService.submitDiagnosticAnswer(diagnosticSessionId, {
        question_id: currentQuestion.id,
        knowledge_level: selectedKnowledgeLevel,
        knowledge_label: currentOption.label
      });

      if (res) {
        const aiTime = res.ai_message?.created_at || new Date().toISOString();
        if (res.assessment_complete || res.completed) {
          setCurrentQuestion(null);
          if (res.result) {
            setResult(res.result);
            setPrepCategory(res.result.category);
            setOnboardingData(prev => ({
              ...prev,
              category: res.result.category,
              assessmentResult: res.result
            }));
          }

          const completionText = res.ai_message?.content || `Assessment complete! Analyzing your baseline diagnostic results...`;
          const aiMsg = {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            content: completionText,
            text: completionText,
            timestamp: aiTime
          };
          setChatHistory(prev => [...prev, aiMsg]);
          
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
          }, 50);

          setTimeout(() => {
            setCurrentStep(5);
          }, 1200);
        } else if (res.next_question) {
          const nextQ = res.next_question;
          const nextIdx = res.questions_answered != null ? res.questions_answered : (questionIndex + 1);
          setQuestionIndex(nextIdx);
          setCurrentQuestion(nextQ);
          setSelectedKnowledgeLevel('basic');

          const feedback = res.ai_message?.content || `Understood.`;
          const subName = nextQ.subject_name || 'Curriculum';
          const topName = nextQ.topic_name || 'Topic';
          const qText = nextQ.question || 'How would you rate your understanding?';

          const aiMsg = {
            id: `ai-${Date.now()}`,
            sender: 'ai',
            content: `${feedback}\n\n**Question ${nextIdx + 1} (${subName} • ${topName})**:\n${qText}\n\n*Select your familiarity level below to proceed.*`,
            text: `${feedback}\nQuestion ${nextIdx + 1}: ${qText}`,
            timestamp: aiTime
          };
          setChatHistory(prev => [...prev, aiMsg]);

          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
          }, 50);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Error submitting answer. Please try again.';
      addToast(msg, 'error');
    } finally {
      setIsSubmittingTurn(false);
      setIsAiThinking(false);
    }
  };

  const handleSubjectToggle = (subjectId) => {
    setSelectedSubjects(prev =>
      prev.includes(subjectId) ? prev.filter(id => id !== subjectId) : [...prev, subjectId]
    );
  };

  const handleTopicToggle = (topicId) => {
    setSelectedTopics(prev =>
      prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId]
    );
  };

  const filteredTopics = topics.filter(t => 
    t.name.toLowerCase().includes(topicSearch.toLowerCase()) || 
    t.subjectName.toLowerCase().includes(topicSearch.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8 text-[#F2F0EF]">
      <div className="flex items-center justify-between relative px-2">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-[#1d3a47] w-full z-0" />
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-[#245F73] transition-all duration-500 z-0"
          style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
        />

        {[
          { step: 1, label: 'Profile', icon: User },
          { step: 2, label: 'Subjects', icon: BookOpen },
          { step: 3, label: 'Topics', icon: CheckSquare },
          { step: 4, label: 'Diagnostic', icon: Brain },
          { step: 5, label: 'Result', icon: Award }
        ].map(st => {
          const Icon = st.icon;
          const isDone = currentStep > st.step;
          const isCurrent = currentStep === st.step;
          return (
            <div key={st.step} className="flex flex-col items-center relative z-10">
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                  isDone
                    ? 'bg-[#245F73] text-[#F2F0EF] shadow-lg shadow-[#245F73]/30 border border-[#3892ad]/40'
                    : isCurrent
                    ? 'bg-[#0e1921] text-[#64c4e3] border-2 border-[#3892ad] shadow-lg shadow-[#245F73]/20 scale-110'
                    : 'bg-[#080d12] text-[#869ab8] border border-[#1d3a47]'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <span className={`text-[10px] sm:text-xs font-semibold mt-2 ${
                isCurrent ? 'text-[#64c4e3]' : isDone ? 'text-[#F2F0EF]' : 'text-[#869ab8]'
              }`}>
                {st.label}
              </span>
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {currentStep === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="p-6 sm:p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/80 space-y-6 shadow-2xl transform-gpu"
          >
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-[#245F73]/25 text-[#64c4e3] border border-[#3892ad]/30 mb-2">
                STEP 1 OF 5
              </span>
              <h2 className="text-2xl font-bold text-[#F2F0EF] mt-1">Tell Us About Your Academic Profile</h2>
              <p className="text-xs text-[#BBBDBC]">We will calibrate your diagnostic pacing and study volume based on your graduation timeline.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-[#BBBDBC] block mb-1">Full Name</label>
                <input
                  type="text"
                  value={studentInfo.fullName}
                  onChange={e => setStudentInfo({ ...studentInfo, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] text-xs text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#BBBDBC] block mb-1">College / Institute</label>
                <input
                  type="text"
                  value={studentInfo.college}
                  onChange={e => setStudentInfo({ ...studentInfo, college: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] text-xs text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#BBBDBC] block mb-1">Current Year</label>
                <select
                  value={studentInfo.currentYear}
                  onChange={e => setStudentInfo({ ...studentInfo, currentYear: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] text-xs text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors cursor-pointer"
                >
                  <option value="2nd Year">2nd Year (Early Starter)</option>
                  <option value="3rd Year">3rd Year (Standard)</option>
                  <option value="Final Year">Final Year (Intensive)</option>
                  <option value="Graduated">Graduated / Dropper</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#BBBDBC] block mb-1">Graduation Year</label>
                <input
                  type="text"
                  value={studentInfo.graduationYear}
                  onChange={e => setStudentInfo({ ...studentInfo, graduationYear: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] text-xs text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-[#BBBDBC]">Daily Study Hours Commitment</label>
                <span className="text-xs font-bold text-[#64c4e3]">{studentInfo.dailyStudyHours} Hours / Day</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={studentInfo.dailyStudyHours}
                onChange={e => setStudentInfo({ ...studentInfo, dailyStudyHours: parseInt(e.target.value) })}
                className="w-full accent-[#245F73]"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => {
                  setOnboardingData({ ...onboardingData, studentInfo });
                  setCurrentStep(2);
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-[#245F73] to-[#1a4b5b] hover:brightness-110 border border-[#3892ad]/40 shadow-lg shadow-[#245F73]/25 cursor-pointer transform-gpu transition-all active:scale-95"
              >
                <span>Continue to Subjects</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {currentStep === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="p-6 sm:p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/80 space-y-6 shadow-2xl transform-gpu"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-[#245F73]/25 text-[#64c4e3] border border-[#3892ad]/30 mb-2">
                  STEP 2 OF 5
                </span>
                <h2 className="text-2xl font-bold text-[#F2F0EF] mt-1">Select Subjects</h2>
                <p className="text-xs text-[#BBBDBC]">Choose the subjects you plan to cover in your preparation.</p>
              </div>
              <span className="text-xs font-bold bg-[#245F73]/25 text-[#64c4e3] px-3 py-1.5 rounded-full border border-[#3892ad]/30">
                {selectedSubjects.length} Selected
              </span>
            </div>

            {subjectsLoading && (
              <div className="flex items-center justify-center gap-2 py-8 text-[#BBBDBC] text-sm">
                <span className="animate-spin text-[#3892ad]">●</span> Loading curriculum subjects…
              </div>
            )}
            {!subjectsLoading && subjectsError && (
              <div className="rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-300">
                {subjectsError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subjects.map(sub => {
                const isSelected = selectedSubjects.includes(sub.id);
                return (
                  <div
                    key={sub.id}
                    onClick={() => handleSubjectToggle(sub.id)}
                    className={`group relative p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between transform-gpu active:scale-[0.99] overflow-hidden ${
                      isSelected
                        ? 'border-[#3892ad] bg-gradient-to-b from-[#142936] to-[#0e1921] shadow-lg shadow-[#245F73]/20'
                        : 'border-[#1d3a47]/70 bg-[#080d12]/60 hover:border-[#3892ad]/40 hover:bg-[#0e1921]'
                    }`}
                  >
                    {/* Pure CSS hardware-composited hover spotlight */}
                    <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(ellipse_at_top_right,rgba(36,95,115,0.18),transparent_70%)]" />

                    <div className="relative z-10">
                      <h4 className="text-sm font-bold text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors">{sub.name}</h4>
                      <p className="text-[11px] text-[#BBBDBC]">{sub.description}</p>
                    </div>
                    <div className="relative z-10 pointer-events-none">
                      <Checkbox
                        isSelected={isSelected}
                        aria-label={sub.name}
                        name={`subject-${sub.id}`}
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between pt-4 border-t border-[#1d3a47]">
              <button
                onClick={() => setCurrentStep(1)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#080d12]/60 border border-[#1d3a47] cursor-pointer transform-gpu transition-all active:scale-95"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => {
                  if (selectedSubjects.length === 0) {
                    addToast('Please select at least 1 subject', 'warning');
                    return;
                  }
                  setOnboardingData({ ...onboardingData, selectedSubjects });
                  setCurrentStep(3);
                }}
                disabled={subjectsLoading || Boolean(subjectsError)}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-[#245F73] to-[#1a4b5b] hover:brightness-110 shadow-lg shadow-[#245F73]/25 border border-[#3892ad]/40 cursor-pointer transform-gpu transition-all active:scale-95"
              >
                <span>Continue to Topics</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {currentStep === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="p-6 sm:p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/80 space-y-6 shadow-2xl transform-gpu"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-[#245F73]/25 text-[#64c4e3] border border-[#3892ad]/30 mb-2">
                  STEP 3 OF 5
                </span>
                <h2 className="text-2xl font-bold text-[#F2F0EF] mt-1">Select Specific Topics to Benchmark</h2>
                <p className="text-xs text-[#BBBDBC]">Pick the topics you wish to evaluate in your AI diagnostic assessment.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedTopics(topics.map(t => t.id))}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#080d12]/70 text-[#BBBDBC] hover:text-[#F2F0EF] border border-[#1d3a47] cursor-pointer transform-gpu transition-colors"
                >
                  Select All
                </button>
                <span className="text-xs font-bold bg-[#245F73]/25 text-[#64c4e3] px-3 py-1.5 rounded-full border border-[#3892ad]/30">
                  {selectedTopics.length} / {topics.length} Selected
                </span>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#869ab8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search topics by name..."
                value={topicSearch}
                onChange={e => setTopicSearch(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] text-xs text-[#F2F0EF] placeholder-[#869ab8] focus:outline-none focus:border-[#3892ad] transition-colors"
              />
              {topicSearch && (
                <button
                  type="button"
                  onClick={() => setTopicSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#869ab8] hover:text-[#F2F0EF] p-0.5 rounded-full hover:bg-[#1d3a47]/60 transition-colors"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {topicsLoading && (
              <div className="flex items-center justify-center gap-2 py-8 text-[#BBBDBC] text-sm">
                <span className="animate-spin text-[#3892ad]">●</span> Loading syllabus topics…
              </div>
            )}
            {!topicsLoading && topicsError && (
              <div className="rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-300">
                {topicsError}
              </div>
            )}
            <div 
              data-lenis-prevent
              className="max-h-96 overflow-y-auto space-y-2 pr-1 overscroll-contain"
            >
              {filteredTopics.map(topic => {
                const isSelected = selectedTopics.includes(topic.id);
                return (
                  <div
                    key={topic.id}
                    onClick={() => handleTopicToggle(topic.id)}
                    className={`group relative p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between transform-gpu active:scale-[0.99] overflow-hidden ${
                      isSelected
                        ? 'border-[#3892ad] bg-gradient-to-b from-[#142936] to-[#0e1921] shadow-md shadow-[#245F73]/15'
                        : 'border-[#1d3a47]/70 bg-[#080d12]/60 hover:border-[#3892ad]/40 hover:bg-[#0e1921]'
                    }`}
                  >
                    <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(ellipse_at_top_right,rgba(36,95,115,0.16),transparent_70%)]" />

                    <div className="space-y-1 relative z-10">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#245F73]/20 text-[#64c4e3] border border-[#3892ad]/30">
                          {topic.subjectName}
                        </span>
                        <span className="text-xs font-bold text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors">{topic.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-[#BBBDBC]">
                        <span>Diff: <strong className="text-[#F2F0EF]">{topic.difficulty}</strong></span>
                        <span>•</span>
                        <span>Weightage: <strong className="text-[#F2F0EF]">{topic.weightage}</strong></span>
                        <span>•</span>
                        <span>Est: <strong className="text-[#F2F0EF]">{topic.estimatedMinutes}m</strong></span>
                      </div>
                    </div>

                    <div className="relative z-10 pointer-events-none shrink-0">
                      <Checkbox
                        isSelected={isSelected}
                        aria-label={topic.name}
                        name={`topic-${topic.id}`}
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between pt-4 border-t border-[#1d3a47]">
              <button
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#080d12]/60 border border-[#1d3a47] cursor-pointer transform-gpu transition-all active:scale-95"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => {
                  if (selectedTopics.length === 0) {
                    addToast('Please select at least 1 topic', 'warning');
                    return;
                  }
                  setOnboardingData({ ...onboardingData, selectedTopics });
                  setCurrentStep(4);
                }}
                disabled={topicsLoading || Boolean(topicsError) || selectedTopics.length === 0}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-[#245F73] to-[#1a4b5b] hover:brightness-110 shadow-lg shadow-[#245F73]/25 border border-[#3892ad]/40 cursor-pointer transform-gpu transition-all active:scale-95"
              >
                <span>Start AI Diagnostic</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {currentStep === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="p-6 sm:p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/80 space-y-5 shadow-2xl transform-gpu"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1d3a47]/80 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#733E24]/30 text-amber-300 border border-[#733E24]/70">
                    <Sparkles className="w-3.5 h-3.5" />
                    STEP 4 OF 5 — AI DIAGNOSTIC ASSESSMENT
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#F2F0EF] tracking-tight">
                  Adaptive Knowledge Evaluation
                </h2>
              </div>

              <div className="flex items-center gap-3 text-right">
                <div>
                  <span className="text-xs font-bold text-[#F2F0EF] block">
                    Question {Math.min(questionIndex + 1, totalQuestions)} of {totalQuestions}
                  </span>
                  <span className="text-[10px] text-[#BBBDBC]">
                    {Math.round(((questionIndex) / totalQuestions) * 100)}% Complete
                  </span>
                </div>
              </div>
            </div>

            <ProgressBar percentage={Math.round(((questionIndex) / totalQuestions) * 100)} height={6} color="amber" />

            {diagnosticLoading ? (
              <div className="py-16 text-center space-y-4 bg-[#080d12]/70 border border-[#1d3a47] rounded-2xl p-8 animate-pulse">
                <div className="w-12 h-12 rounded-2xl bg-[#245F73]/25 border border-[#3892ad]/40 text-[#64c4e3] flex items-center justify-center mx-auto">
                  <Bot className="w-6 h-6 animate-bounce" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-base font-bold text-[#F2F0EF]">🤖 Preparing Your Diagnostic Assessment</h3>
                  <p className="text-xs text-[#BBBDBC] leading-relaxed">
                    Gemini is reviewing your selected curriculum topics and generating customized familiarity questions...
                  </p>
                </div>
              </div>
            ) : diagnosticError ? (
              <div className="py-12 text-center space-y-4 bg-[#080d12]/70 border border-rose-500/30 rounded-2xl p-6">
                <p className="text-sm font-semibold text-rose-300">{diagnosticError}</p>
                <button
                  onClick={initDynamicDiagnostic}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#245F73] text-[#F2F0EF] transition-all cursor-pointer shadow-md"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <div 
                  ref={chatContainerRef}
                  data-lenis-prevent
                  className="h-[380px] sm:h-[420px] overflow-y-auto space-y-4 p-4 rounded-2xl bg-[#080d12]/80 border border-[#1d3a47]/90 scroll-smooth pr-2"
                >
                  {chatHistory.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.sender === 'ai' && (
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#245F73] to-[#143947] border border-[#3892ad]/40 text-[#64c4e3] flex items-center justify-center shrink-0 shadow-md">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-xl p-4 rounded-2xl text-xs leading-relaxed space-y-2.5 shadow-md ${
                          msg.sender === 'student'
                            ? 'bg-[#245F73]/40 border border-[#3892ad]/50 text-[#F2F0EF] ml-auto'
                            : 'bg-[#0e1921] border border-[#1d3a47] text-[#BBBDBC]'
                        }`}
                      >
                        <div className="whitespace-pre-wrap font-medium text-[13px] text-[#F2F0EF]">
                          {renderMessageText(msg.content || msg.text || '')}
                        </div>
                        <span className="text-[10px] text-[#869ab8] block text-right font-normal">
                          {formatMessageTime(msg.timestamp || msg.created_at)}
                        </span>
                      </div>

                      {msg.sender === 'student' && (
                        <div className="w-8 h-8 rounded-xl bg-[#245F73] border border-[#3892ad]/50 text-[#F2F0EF] font-bold text-xs flex items-center justify-center shrink-0 shadow-md">
                          {studentName ? studentName.charAt(0).toUpperCase() : 'U'}
                        </div>
                      )}
                    </div>
                  ))}

                  {isAiThinking && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#245F73] to-[#143947] border border-[#3892ad]/40 text-[#64c4e3] flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 animate-spin" />
                      </div>
                      <div className="p-3 rounded-2xl bg-[#0e1921] border border-[#1d3a47] text-xs text-[#BBBDBC] flex items-center gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-[#64c4e3] animate-ping" />
                        <span>Gemini is evaluating your response...</span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {currentQuestion && (
                  <div className="space-y-4 pt-2">
                    {/* Active Question Banner */}
                    <div className="p-4 rounded-2xl bg-[#080d12]/90 border border-[#3892ad]/40 shadow-lg space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#245F73]/40 text-[#64c4e3] border border-[#3892ad]/30">
                          {currentQuestion.subject_name || 'Subject'}
                        </span>
                        <span className="text-xs font-semibold text-[#F2F0EF]">
                          {currentQuestion.topic_name || 'Topic'}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1d3a47]/60 text-amber-300 ml-auto font-medium">
                          Difficulty: {currentQuestion.difficulty || 'Medium'}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#F2F0EF] leading-snug">
                        {currentQuestion.question}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#F2F0EF] flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>Select Your Familiarity / Confidence Level:</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentQuestion.options?.map((opt) => {
                        const isSelected = selectedKnowledgeLevel === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            disabled={isSubmittingTurn}
                            onClick={() => setSelectedKnowledgeLevel(opt.value)}
                            className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between gap-2 transform-gpu active:scale-[0.99] ${
                              isSelected
                                ? 'bg-[#245F73]/30 border-[#3892ad] text-[#F2F0EF] shadow-md shadow-[#245F73]/20 font-bold'
                                : 'bg-[#0e1921]/70 border-[#1d3a47]/80 text-[#BBBDBC] hover:border-[#3892ad]/40 hover:text-[#F2F0EF]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#64c4e3] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(3)}
                        disabled={isSubmittingTurn}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-[#BBBDBC] hover:text-[#F2F0EF] disabled:opacity-30 cursor-pointer"
                      >
                        Back to Topics
                      </button>

                      <button
                        type="button"
                        onClick={handleContinueTurn}
                        disabled={isSubmittingTurn || !selectedKnowledgeLevel}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-[#F2F0EF] bg-gradient-to-r from-[#245F73] to-[#1a4b5b] hover:from-[#2c748c] transition-all cursor-pointer shadow-lg shadow-[#245F73]/25 border border-[#3892ad]/40 transform-gpu active:scale-95"
                      >
                        {isSubmittingTurn ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <span>Continue</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {currentStep === 5 && result && (
          <motion.div
            key="step-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="p-6 sm:p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/80 text-center space-y-8 shadow-2xl transform-gpu"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-[#0b8e6c]/20 text-emerald-300 border border-[#0b8e6c]/40">
                DIAGNOSTIC COMPLETE
              </span>
              <h2 className="text-3xl font-extrabold text-[#F2F0EF]">Your Preparation Category</h2>
            </div>

            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#080d12]/90 border border-[#3892ad]/40 max-w-md mx-auto space-y-3 shadow-xl">
              <span className="text-3xl font-extrabold text-[#64c4e3] tracking-tight">{result.category}</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-0.5 rounded-full">
                {result.score}% Readiness Benchmark
              </span>
              <p className="text-xs text-[#BBBDBC] max-w-xs leading-relaxed">{result.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="p-4 rounded-xl border border-[#0b8e6c]/30 bg-[#080d12]/70 space-y-2">
                <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Your Strengths
                </h4>
                <ul className="text-xs text-[#BBBDBC] space-y-1.5 pl-4 list-disc">
                  {result.strengths?.map((st, i) => (
                    <li key={i}>{st}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-[#733E24]/40 bg-[#080d12]/70 space-y-2">
                <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-400" /> Priority Focus Areas
                </h4>
                <ul className="text-xs text-[#BBBDBC] space-y-1.5 pl-4 list-disc">
                  {result.priority_focus?.map((pf, i) => (
                    <li key={i}>{pf}</li>
                  ))}
                </ul>
              </div>
            </div>

            {result.recommended_resources && result.recommended_resources.length > 0 && (
              <div className="text-left space-y-3">
                <h4 className="text-xs font-bold text-[#F2F0EF]">Recommended Diagnostic Resources:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.recommended_resources.map((res, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        if (res.url?.startsWith('/')) navigate(res.url);
                        else if (res.url) window.open(res.url, '_blank', 'noopener,noreferrer');
                      }}
                      className="p-3 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] hover:border-[#3892ad] transition-all cursor-pointer flex justify-between items-center"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-[#64c4e3] block">{res.platform}</span>
                        <span className="text-xs font-semibold text-[#F2F0EF] line-clamp-1">{res.resource_name}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#869ab8] shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#1d3a47]">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center gap-2 px-10 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-[#245F73] via-[#2c748c] to-[#1d5062] hover:brightness-110 shadow-xl shadow-[#245F73]/30 border border-[#3892ad]/40 cursor-pointer transform-gpu transition-all active:scale-95"
              >
                <span>View My Personalized Dashboard & Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
    </div>
  );
}
