import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import { practiceService } from '../services/api';
import { mockPracticeQuestions } from '../data/mockPractice';
import { 
  Pencil, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowRight, 
  RotateCcw, 
  BookOpen, 
  Filter, 
  HelpCircle,
  Award,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function Practice() {
  const { addToast } = useStudent();
  const [questions, setQuestions] = useState(mockPracticeQuestions);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [stats, setStats] = useState({ total_attempted: 186, correct_attempts: 145, accuracy_percentage: 78 });
  const [loading, setLoading] = useState(true);

  const fetchPracticeData = async () => {
    setLoading(true);
    try {
      const qList = await practiceService.getQuestions({ limit: 10 });
      if (qList && qList.length > 0) {
        setQuestions(qList);
      }
      const st = await practiceService.getStatistics();
      if (st) setStats(st);
    } catch (err) {
      console.warn("Using fallback practice questions:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPracticeData();
  }, []);

  const currentQ = questions[questionIdx] || questions[0];

  const handleOptionSelect = (optVal) => {
    if (isSubmitted) return;
    setSelectedOption(optVal);
  };

  const handleSubmit = async () => {
    if (!selectedOption) {
      addToast('Please select an answer option', 'warning');
      return;
    }
    try {
      const res = await practiceService.submitAttempt({
        question_id: currentQ.id,
        selected_option: selectedOption
      });
      setIsSubmitted(true);
      setEvalResult(res);
      addToast(
        res.is_correct ? '🎉 Correct answer! Great job.' : '❌ Incorrect. Review explanation below.',
        res.is_correct ? 'success' : 'error'
      );
    } catch (err) {
      addToast(err.message || 'Failed to submit attempt', 'error');
    }
  };

  const handleNext = () => {
    if (questionIdx < questions.length - 1) {
      setQuestionIdx(questionIdx + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setEvalResult(null);
    } else {
      addToast('Practice set completed!', 'success');
      setQuestionIdx(0);
      setSelectedOption(null);
      setIsSubmitted(false);
      setEvalResult(null);
    }
  };

  return (
    <div className="space-y-8 pb-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={Pencil}>PRACTICE HUB</Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Question Solver & PYQs
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Targeted GATE CSE numericals and conceptual questions with instant feedback.
          </p>
        </div>

        {/* Stats Pill */}
        <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-950/40 p-3 rounded-2xl border border-blue-200 dark:border-blue-900 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Accuracy</span>
            <strong className="text-blue-600 dark:text-blue-400 text-sm font-extrabold">{stats.accuracy_percentage}%</strong>
          </div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Solved</span>
            <strong className="text-slate-900 dark:text-white text-sm font-extrabold">{stats.total_attempted} Qs</strong>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        /* Question Card */
        <Card className="p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 text-xs">
            <Badge variant="indigo">{currentQ.source || "GATE Previous Years"}</Badge>
            <span className="text-slate-500">Question {questionIdx + 1} of {questions.length}</span>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
              {currentQ.question_text || currentQ.questionText}
            </h3>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {(currentQ.options || ["Option A", "Option B", "Option C", "Option D"]).map((opt, idx) => {
              const optText = typeof opt === 'string' ? opt : (opt.text || opt.label);
              const isSelected = selectedOption === optText;
              let borderStyle = "border-slate-200 dark:border-slate-700/80 hover:border-blue-500";
              if (isSelected) borderStyle = "border-blue-600 dark:border-blue-500 bg-blue-50/40 dark:bg-blue-950/40";
              if (isSubmitted && evalResult) {
                if (optText === evalResult.correct_answer) borderStyle = "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/40";
                else if (isSelected && !evalResult.is_correct) borderStyle = "border-rose-500 bg-rose-50/40 dark:bg-rose-950/40";
              }

              return (
                <div
                  key={idx}
                  onClick={() => handleOptionSelect(optText)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between text-xs font-semibold ${borderStyle}`}
                >
                  <span className="text-slate-800 dark:text-slate-200">{optText}</span>
                  {isSubmitted && evalResult?.correct_answer === optText && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                  {isSubmitted && isSelected && evalResult && !evalResult.is_correct && (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Explanation Box */}
          {isSubmitted && evalResult && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-blue-500" /> Explanation
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {evalResult.explanation}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400">Difficulty: <strong className="text-amber-500">{currentQ.difficulty || "Medium"}</strong></span>
            {!isSubmitted ? (
              <Button variant="primary" onClick={handleSubmit}>
                Submit Answer
              </Button>
            ) : (
              <Button variant="primary" icon={ArrowRight} iconPosition="right" onClick={handleNext}>
                Next Question
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
