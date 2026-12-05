import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { curriculumService } from '../services/api';
import { GraduationCap, CheckCircle2, ArrowRight, BookOpen, Sparkles, Loader2 } from 'lucide-react';


function toExamCard(exam, subjects = [], topicCount = 0) {
  const id = exam.exam_id || exam.id;
  return {
    ...exam,
    id,
    exam_id: id,
    name: exam.name || exam.title || 'Curriculum Path',
    title: exam.name || exam.title || 'Curriculum Path',
    subtitle: exam.code ? `Exam code: ${exam.code}` : 'Curriculum path',
    category: exam.code ? `Exam code: ${exam.code}` : 'Available curriculum',
    subjectsCount: Array.isArray(subjects) ? subjects.length : 0,
    topicsCount: topicCount || 0,
    difficulty: exam.difficulty || 'Adaptive',
    description: exam.description || 'A structured curriculum path ready for personalized preparation.',
  };
}

export default function ExamSelection() {
  const navigate = useNavigate();
  const { selectedExam, setSelectedExam, addToast } = useStudent();
  const [exams, setExams] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function loadExams() {
      setLoading(true);
      setError('');
      try {
        const records = await curriculumService.getExams();
        const list = Array.isArray(records) ? records : [];
        const cards = await Promise.all(
          list.map(async (exam) => {
            const examId = exam.exam_id || exam.id;
            let subjects = [];
            try {
              const subRes = await curriculumService.getSubjects(examId);
              subjects = Array.isArray(subRes) ? subRes : [];
            } catch (e) {
              // Ignore subject query error
            }
            return toExamCard(exam, subjects, subjects.length * 7 || 78);
          })
        );

        if (!isActive) return;
        setExams(cards);
        const currentExamId = selectedExam?.exam_id || selectedExam?.id;
        if (currentExamId && cards.some((c) => c.id === currentExamId)) {
          setSelectedId(currentExamId);
        } else if (cards.length > 0) {
          setSelectedId(cards[0].id);
        }
      } catch (requestError) {
        if (!isActive) return;
        const message = requestError.message || 'Unable to load the available exams.';
        setError(message);
        addToast(message, 'error');
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadExams();
    return () => {
      isActive = false;
    };
  }, []);

  const handleContinue = () => {
    const exam = exams.find((item) => item.id === selectedId);
    if (!exam) {
      addToast('Choose an exam before continuing.', 'warning');
      return;
    }
    setSelectedExam(exam);
    addToast(`${exam.title} selected.`, 'success');
    navigate('/onboarding');
  };

  return (
    <div className="py-12 px-4 max-w-4xl mx-auto space-y-8 relative z-10">
      {/* Ambient glowing backdrop */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-[32rem] h-[32rem] bg-gradient-to-br from-[#245F73]/20 via-[#1d3a47]/10 to-[#733E24]/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#245F73]/20 border border-[#3892ad]/40 text-[#64c4e3] shadow-sm shadow-[#245F73]/20">
          <Sparkles className="w-3.5 h-3.5 text-[#64c4e3]" />
          <span className="tracking-wide">PATH SELECTION</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F2F0EF] tracking-tight">
          Choose Your Path
        </h1>
        <p className="text-[#BBBDBC] text-sm max-w-md mx-auto leading-relaxed">
          Select an examination to customize your diagnostic assessment and roadmap.
        </p>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-3 py-16 text-[#BBBDBC]">
          <Loader2 className="w-5 h-5 animate-spin text-[#3892ad]" /> 
          <span>Loading available exams…</span>
        </div>
      )}

      {!loading && error && (
        <div className="p-8 rounded-2xl border border-[#1d3a47] bg-[#0e1921]/90 text-center space-y-4 max-w-md mx-auto">
          <div className="p-3 w-fit mx-auto rounded-xl bg-[#245F73]/20 text-[#64c4e3] border border-[#3892ad]/30">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#F2F0EF]">Exams could not be loaded</h3>
          <p className="text-xs text-[#BBBDBC] leading-relaxed">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2 rounded-xl text-xs font-bold text-[#F2F0EF] bg-[#245F73] hover:bg-[#2c748c] transition-colors"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && exams.length === 0 && (
        <div className="p-8 rounded-2xl border border-[#1d3a47] bg-[#0e1921]/90 text-center space-y-4 max-w-md mx-auto">
          <div className="p-3 w-fit mx-auto rounded-xl bg-[#245F73]/20 text-[#64c4e3] border border-[#3892ad]/30">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#F2F0EF]">No exams are available yet</h3>
          <p className="text-xs text-[#BBBDBC] leading-relaxed">Import curriculum data, then return here to choose an exam.</p>
        </div>
      )}

      {!loading && !error && exams.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {exams.map((exam) => {
              const isSelected = selectedId === exam.id;
              return (
                <div
                  key={exam.id}
                  onClick={() => setSelectedId(exam.id)}
                  className={`relative cursor-pointer transition-all duration-300 rounded-2xl p-6 flex flex-col justify-between space-y-6 backdrop-blur-xl border ${
                    isSelected
                      ? 'border-[#3892ad] bg-gradient-to-b from-[#142936] to-[#0e1921] shadow-2xl shadow-[#245F73]/30 ring-1 ring-[#3892ad]/50 scale-[1.01]'
                      : 'border-[#1d3a47]/70 bg-[#0e1921]/80 hover:border-[#3892ad]/40 hover:bg-[#12222d]/90 opacity-80 hover:opacity-100 hover:scale-[1.005]'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-4 right-4 text-[#64c4e3]">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                  )}

                  <div className="space-y-3.5">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-[#245F73]/25 text-[#64c4e3] border border-[#3892ad]/30">
                      {exam.category}
                    </span>
                    <div className="flex items-center gap-3.5">
                      <div className="p-2.5 bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] rounded-xl border border-[#3892ad]/40 shadow-lg shadow-[#245F73]/25">
                        <GraduationCap className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#F2F0EF] tracking-tight">{exam.title}</h3>
                        <p className="text-xs text-[#BBBDBC]">{exam.subtitle}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#BBBDBC] leading-relaxed pt-1">{exam.description}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-[#1d3a47]/80 text-center text-xs">
                    <div className="p-2.5 rounded-xl bg-[#080d12]/90 border border-[#1d3a47]/60">
                      <span className="text-[10px] text-[#869ab8] block font-mono font-medium tracking-wider uppercase">SUBJECTS</span>
                      <strong className="text-[#F2F0EF] font-bold text-xs">{exam.subjectsCount} Core</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#080d12]/90 border border-[#1d3a47]/60">
                      <span className="text-[10px] text-[#869ab8] block font-mono font-medium tracking-wider uppercase">TOPICS</span>
                      <strong className="text-[#F2F0EF] font-bold text-xs">{exam.topicsCount} Topics</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#080d12]/90 border border-[#1d3a47]/60">
                      <span className="text-[10px] text-[#869ab8] block font-mono font-medium tracking-wider uppercase">MODE</span>
                      <strong className="text-[#64c4e3] font-bold text-xs">{exam.difficulty}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={handleContinue}
              disabled={!selectedId}
              className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[#F2F0EF] bg-gradient-to-r from-[#245F73] via-[#2c748c] to-[#1d5062] hover:brightness-110 shadow-xl shadow-[#245F73]/30 border border-[#3892ad]/40 hover:scale-[1.02] active:scale-[0.99]"
            >
              <span>Continue to Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
