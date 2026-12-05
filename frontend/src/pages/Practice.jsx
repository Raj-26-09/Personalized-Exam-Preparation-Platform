import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { practiceService } from '../services/api';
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

function renderFormattedText(text) {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*|`.*?`|\$.*?\$)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold text-[#F2F0EF]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="px-1.5 py-0.5 rounded bg-[#142936] text-[#64c4e3] font-mono text-[11px] border border-[#1d3a47]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('$') && part.endsWith('$')) {
      return (
        <span key={i} className="px-1.5 py-0.5 rounded bg-[#10202b] text-[#93c5fd] font-mono text-[11px] border border-[#1e3a4e]">
          {part.slice(1, -1)}
        </span>
      );
    }
    return part;
  });
}

function renderQuestionContent(text) {
  if (!text) return null;

  // Split into code blocks and text segments
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const blocks = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    blocks.push({ type: 'code', lang: match[1] || 'code', content: match[2].trimEnd() });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    blocks.push({ type: 'text', content: text.substring(lastIndex) });
  }

  return (
    <div className="space-y-4">
      {blocks.map((block, bIdx) => {
        if (block.type === 'code') {
          return (
            <div key={bIdx} className="rounded-2xl border border-[#1d3a47] bg-[#060a0e] overflow-hidden shadow-lg shadow-black/40 my-3">
              <div className="flex items-center justify-between px-4 py-2 bg-[#0d1720] border-b border-[#1d3a47]/80 text-[11px] font-mono text-[#869ab8]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 uppercase tracking-wider text-[10px] text-[#64c4e3] font-bold">
                    {block.lang || 'Code'}
                  </span>
                </div>
              </div>
              <pre className="p-4 text-xs sm:text-[13px] font-mono text-[#e2e8f0] overflow-x-auto leading-relaxed selection:bg-[#245F73]">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        // Parse paragraphs, tables, statements, bullet points
        const lines = block.content.split('\n');
        const elements = [];
        let tableLines = [];

        const flushTable = () => {
          if (tableLines.length > 0) {
            elements.push({ type: 'table', lines: [...tableLines] });
            tableLines = [];
          }
        };

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const trimmed = line.trim();

          // Markdown table check
          if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2) {
            tableLines.push(trimmed);
            continue;
          } else {
            flushTable();
          }

          if (trimmed.length === 0) {
            elements.push({ type: 'spacer' });
            continue;
          }

          // Statements: "Statement I:", "I.", "(P)", "1."
          const isStatement = /^(Statement\s+[I|V|X|\d]+|Statement\s+[A-Z]|[I|V|X]+\.|\([P|Q|R|S|T|\d+]\)|\d+\.)\s*[:\-]?\s*(.*)/i.exec(trimmed);
          if (isStatement) {
            elements.push({
              type: 'statement',
              badge: isStatement[1],
              body: isStatement[2]
            });
            continue;
          }

          // Bullet items
          if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
            elements.push({
              type: 'bullet',
              body: trimmed.replace(/^[-•*]\s*/, '')
            });
            continue;
          }

          // Regular paragraph
          elements.push({
            type: 'paragraph',
            body: trimmed
          });
        }
        flushTable();

        return (
          <div key={bIdx} className="space-y-2.5">
            {elements.map((el, eIdx) => {
              if (el.type === 'spacer') {
                return <div key={eIdx} className="h-1" />;
              }

              if (el.type === 'table') {
                const rows = el.lines
                  .filter(l => !/^\|?\s*[-:]+[-| :]*\s*\|?$/.test(l))
                  .map(l => l.split('|').slice(1, -1).map(c => c.trim()));
                
                if (rows.length === 0) return null;
                const header = rows[0];
                const dataRows = rows.slice(1);

                return (
                  <div key={eIdx} className="overflow-x-auto rounded-xl border border-[#1d3a47] my-3">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#142936] text-[#64c4e3] font-bold border-b border-[#1d3a47]">
                        <tr>
                          {header.map((col, cIdx) => (
                            <th key={cIdx} className="px-3.5 py-2.5 border-r border-[#1d3a47]/60 last:border-0 uppercase tracking-wider text-[11px]">
                              {renderFormattedText(col)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1d3a47]/60 bg-[#080d12]/80">
                        {dataRows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#112330]/60 transition-colors">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3.5 py-2.5 border-r border-[#1d3a47]/40 last:border-0 text-[#F2F0EF]">
                                {renderFormattedText(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              if (el.type === 'statement') {
                return (
                  <div key={eIdx} className="flex items-start gap-3 p-3 rounded-xl bg-[#080d12]/80 border border-[#1d3a47] my-1.5 shadow-sm">
                    <span className="px-2 py-0.5 rounded-md bg-[#245F73]/30 text-[#64c4e3] font-mono text-[11px] font-bold border border-[#3892ad]/40 shrink-0 mt-0.5">
                      {el.badge}
                    </span>
                    <span className="text-xs sm:text-[13px] text-[#F2F0EF] leading-relaxed pt-0.5">
                      {renderFormattedText(el.body)}
                    </span>
                  </div>
                );
              }

              if (el.type === 'bullet') {
                return (
                  <div key={eIdx} className="flex items-start gap-2.5 pl-3 text-xs sm:text-[13px] text-[#BBBDBC]">
                    <span className="text-[#3892ad] font-bold shrink-0 mt-0.5">•</span>
                    <span className="leading-relaxed">{renderFormattedText(el.body)}</span>
                  </div>
                );
              }

              return (
                <p key={eIdx} className="text-sm sm:text-base font-semibold text-[#F2F0EF] leading-relaxed">
                  {renderFormattedText(el.body)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function formatExplanation(text) {
  if (!text) return null;
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  return (
    <div className="space-y-3 pt-1">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        const isHeader = /^(Concept|Step-by-Step Breakdown|Step \d+|Formula|Formula Applied|Calculation|Conclusion|Key Takeaway|Operation Breakdown|Step-by-Step K-Map Grouping|Step-by-Step Recursion Trace|Step-by-Step Tree Construction|Analysis of Options|Recurrence Relation):/i.test(trimmed);
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ');

        if (isHeader) {
          const colonIdx = trimmed.indexOf(':');
          const headerTitle = trimmed.substring(0, colonIdx + 1);
          const rest = trimmed.substring(colonIdx + 1).trim();
          return (
            <div key={idx} className="space-y-1.5 pt-1">
              <span className="font-bold text-[#64c4e3] block text-xs tracking-wide uppercase">
                {headerTitle}
              </span>
              {rest && (
                <p className="text-[#BBBDBC] leading-relaxed pl-2 text-xs">
                  {renderFormattedText(rest)}
                </p>
              )}
            </div>
          );
        }

        if (isBullet) {
          const bulletContent = trimmed.replace(/^[-•*]\s*/, '');
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-2 text-xs text-[#BBBDBC]">
              <span className="text-[#3892ad] font-bold mt-0.5 shrink-0">•</span>
              <span className="leading-relaxed">{renderFormattedText(bulletContent)}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-[#BBBDBC] leading-relaxed text-xs">
            {renderFormattedText(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export default function Practice() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const initialTopic = searchParams.get('topic') || location.state?.topicName || 'CPU Scheduling';
  const initialTopicId = searchParams.get('topic_id') || location.state?.topicId || '';
  const { addToast } = useStudent();
  const [questions, setQuestions] = useState([]);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [stats, setStats] = useState({ total_attempted: 0, correct_attempts: 0, accuracy_percentage: 0 });
  // Session-specific performance tracking
  const [sessionStats, setSessionStats] = useState(() => {
    try {
      const saved = sessionStorage.getItem('practice_session_stats');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { attempted: 0, correct: 0, accuracy: 0 };
  });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTopicName, setSelectedTopicName] = useState(initialTopic);
  const [selectedTopicId, setSelectedTopicId] = useState(initialTopicId);
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');

  const fetchQuestionsForTopic = useCallback(async (topicName = selectedTopicName, topicId = selectedTopicId, diff = selectedDifficulty) => {
    setLoading(true);
    try {
      const params = { limit: 10 };
      if (topicId) params.topic_id = topicId;
      if (topicName) params.topic_name = topicName;
      if (diff && diff !== 'All') params.difficulty = diff;

      const qList = await practiceService.getQuestions(params);
      if (qList && qList.length > 0) {
        setQuestions(qList);
        setQuestionIdx(0);
        setSelectedOption(null);
        setIsSubmitted(false);
        setEvalResult(null);
      } else {
        // If no questions exist yet for this specific topic, generate one on demand
        const newQ = await practiceService.generateQuestion({
          topic_id: topicId || undefined,
          topic_name: topicName,
          difficulty: diff || 'Medium'
        });
        if (newQ && newQ.id) {
          setQuestions([newQ]);
          setQuestionIdx(0);
          setSelectedOption(null);
          setIsSubmitted(false);
          setEvalResult(null);
        } else {
          setQuestions([]);
        }
      }

      const st = await practiceService.getStatistics();
      if (st) setStats(st);
    } catch (err) {
      console.error("Failed to load topic practice questions:", err.message);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [selectedTopicName, selectedTopicId, selectedDifficulty]);

  const urlTopic = searchParams.get('topic');
  const urlTopicId = searchParams.get('topic_id');

  useEffect(() => {
    const targetTopic = urlTopic || location.state?.topicName || 'CPU Scheduling';
    const targetTopicId = urlTopicId || location.state?.topicId || '';
    setSelectedTopicName(targetTopic);
    setSelectedTopicId(targetTopicId);
    fetchQuestionsForTopic(targetTopic, targetTopicId, selectedDifficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlTopic, urlTopicId]);

  const handleTopicChange = (newTopicName) => {
    setSelectedTopicName(newTopicName);
    setSelectedTopicId('');
    fetchQuestionsForTopic(newTopicName, '', selectedDifficulty);
  };

  const handleDifficultyChange = (newDiff) => {
    setSelectedDifficulty(newDiff);
    fetchQuestionsForTopic(selectedTopicName, selectedTopicId, newDiff);
  };

  const handleResetSession = () => {
    const fresh = { attempted: 0, correct: 0, accuracy: 0 };
    setSessionStats(fresh);
    try {
      sessionStorage.setItem('practice_session_stats', JSON.stringify(fresh));
    } catch (e) {}
    addToast('Practice session counters reset', 'info');
  };

  const currentQ = questions[questionIdx] || questions[0];

  const handleGenerateAiQuestion = async () => {
    setGenerating(true);
    try {
      const newQ = await practiceService.generateQuestion({
        topic_id: selectedTopicId || undefined,
        topic_name: selectedTopicName,
        difficulty: selectedDifficulty
      });
      if (newQ && newQ.id) {
        setQuestions(prev => [newQ, ...prev]);
        setQuestionIdx(0);
        setSelectedOption(null);
        setIsSubmitted(false);
        setEvalResult(null);
        addToast(`✨ New ${selectedDifficulty} AI question on "${selectedTopicName}" generated!`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Failed to generate AI question.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleOptionSelect = (optVal) => {
    if (isSubmitted || submitting) return;
    setSelectedOption(optVal);
  };

  const handleSubmit = async () => {
    if (isSubmitted || submitting) return;
    if (!selectedOption) {
      addToast('Please select an answer option', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const res = await practiceService.submitAttempt({
        question_id: currentQ.id,
        selected_option: selectedOption
      });
      setIsSubmitted(true);
      setEvalResult(res);

      // 1. Immediately update session-level statistics
      const nextSessionAttempted = (sessionStats.attempted || 0) + 1;
      const nextSessionCorrect = (sessionStats.correct || 0) + (res.is_correct ? 1 : 0);
      const nextSessionAccuracy = Math.round((nextSessionCorrect / nextSessionAttempted) * 100);
      const updatedSession = {
        attempted: nextSessionAttempted,
        correct: nextSessionCorrect,
        accuracy: nextSessionAccuracy
      };
      setSessionStats(updatedSession);
      try {
        sessionStorage.setItem('practice_session_stats', JSON.stringify(updatedSession));
      } catch (e) {}

      // 2. Immediately update overall statistics (optimistic update)
      setStats(prev => {
        const nextTotal = (prev.total_attempted || 0) + 1;
        const nextCorrect = (prev.correct_attempts || 0) + (res.is_correct ? 1 : 0);
        const nextAcc = Math.round((nextCorrect / nextTotal) * 100);
        return {
          ...prev,
          total_attempted: nextTotal,
          correct_attempts: nextCorrect,
          accuracy_percentage: nextAcc
        };
      });

      // 3. Asynchronously verify with backend DB statistics
      practiceService.getStatistics().then(st => {
        if (st) setStats(st);
      }).catch(err => console.error("Failed to refresh statistics:", err));

      addToast(
        res.is_correct ? '🎉 Correct answer! Great job.' : '❌ Incorrect. Review explanation below.',
        res.is_correct ? 'success' : 'error'
      );
    } catch (err) {
      addToast(err.message || 'Failed to submit attempt', 'error');
    } finally {
      setSubmitting(false);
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
          <Badge variant="indigo" icon={Pencil}>ADAPTIVE PRACTICE</Badge>
          <h1 className="text-2xl font-extrabold text-[#F2F0EF] mt-1 tracking-tight">
            Curriculum Question Practice
          </h1>
          <p className="text-xs text-[#BBBDBC]">
            Master core topics through high-frequency GATE questions with detailed step-by-step solutions.
          </p>
        </div>

        {/* Stats Pill */}
        <div className="flex flex-wrap items-center gap-3 bg-[#0e1921]/95 p-3 rounded-2xl border border-[#1d3a47] text-xs shadow-lg shadow-black/20">
          {/* Current Session Stats */}
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[#869ab8] text-[10px] font-bold uppercase tracking-wider">Session Solved</span>
              </div>
              <strong className="text-[#F2F0EF] text-sm font-black pl-3.5 block mt-0.5">
                {sessionStats.attempted} <span className="text-[11px] font-medium text-[#869ab8]">Qs</span>
              </strong>
            </div>

            <div className="h-7 w-px bg-[#1d3a47]" />

            <div>
              <span className="text-[#869ab8] text-[10px] font-bold uppercase tracking-wider block">Session Accuracy</span>
              <strong className={`text-sm font-black block mt-0.5 ${
                sessionStats.attempted > 0 
                  ? (sessionStats.accuracy >= 70 ? 'text-emerald-400' : sessionStats.accuracy >= 40 ? 'text-amber-400' : 'text-rose-400') 
                  : 'text-[#64c4e3]'
              }`}>
                {sessionStats.attempted > 0 ? `${sessionStats.accuracy}%` : '—'}
              </strong>
            </div>

            {sessionStats.attempted > 0 && (
              <button
                onClick={handleResetSession}
                title="Reset session counters"
                className="p-1 rounded-lg hover:bg-[#142936] text-[#869ab8] hover:text-[#64c4e3] transition-colors cursor-pointer ml-0.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="hidden sm:block h-7 w-px bg-[#1d3a47]" />

          {/* All-Time Overall Stats */}
          <div className="pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1d3a47]/60 w-full sm:w-auto">
            <span className="text-[#869ab8] text-[10px] font-bold uppercase tracking-wider block">All-Time</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <strong className="text-[#64c4e3] text-sm font-extrabold">{stats.accuracy_percentage}%</strong>
              <span className="text-[#869ab8] text-[11px]">({stats.total_attempted} total)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Topic Filter & AI Question Generator Toolbar */}
      <div className="p-4 rounded-2xl bg-[#0e1921]/90 border border-[#1d3a47] shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#64c4e3] font-bold flex items-center gap-1.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5" /> Topic:
          </span>
          <select
            value={selectedTopicName}
            onChange={(e) => handleTopicChange(e.target.value)}
            className="p-2 rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-all cursor-pointer font-medium max-w-xs sm:max-w-sm truncate"
          >
            {![
              "CPU Scheduling",
              "Deadlock Detection & Prevention",
              "Virtual Memory & Paging",
              "Relational Normalization & BCNF",
              "Transactions & Concurrency Control",
              "B+ Trees & Indexing",
              "IPv4 Subnetting & CIDR",
              "TCP Congestion Control",
              "Cache Memory & Mapping",
              "Instruction Pipelining",
              "Asymptotic Analysis & Recurrences",
              "Graph Algorithms & Shortest Path",
              "Dynamic Programming",
              "Binary Search Trees",
              "Finite Automata & Regular Languages",
              "Boolean Algebra & K-Maps"
            ].includes(selectedTopicName) && (
              <option value={selectedTopicName}>{selectedTopicName}</option>
            )}
            <option value="CPU Scheduling">CPU Scheduling</option>
            <option value="Deadlock Detection & Prevention">Deadlock Detection</option>
            <option value="Virtual Memory & Paging">Virtual Memory & Paging</option>
            <option value="Relational Normalization & BCNF">Relational Normalization & BCNF</option>
            <option value="Transactions & Concurrency Control">Transactions & Concurrency</option>
            <option value="B+ Trees & Indexing">B+ Trees & Indexing</option>
            <option value="IPv4 Subnetting & CIDR">IPv4 Subnetting & CIDR</option>
            <option value="TCP Congestion Control">TCP Congestion Control</option>
            <option value="Cache Memory & Mapping">Cache Memory & Mapping</option>
            <option value="Instruction Pipelining">Instruction Pipelining</option>
            <option value="Asymptotic Analysis & Recurrences">Asymptotic Analysis</option>
            <option value="Graph Algorithms & Shortest Path">Graph Algorithms</option>
            <option value="Dynamic Programming">Dynamic Programming</option>
            <option value="Binary Search Trees">Binary Search Trees</option>
            <option value="Finite Automata & Regular Languages">Theory of Computation</option>
            <option value="Boolean Algebra & K-Maps">Digital Logic</option>
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => handleDifficultyChange(e.target.value)}
            className="p-2 rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-all cursor-pointer font-medium"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <button
          onClick={handleGenerateAiQuestion}
          disabled={generating}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold text-xs text-[#F2F0EF] bg-gradient-to-r from-[#245F73] via-[#2c748c] to-[#1d5062] hover:brightness-110 shadow-lg shadow-[#245F73]/25 border border-[#3892ad]/40 cursor-pointer disabled:opacity-50 transition-all active:scale-[0.98]"
        >
          {generating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generating with AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#64c4e3]" />
              <span>Generate AI Question</span>
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#3892ad]">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : !currentQ ? (
        <Card className="p-8 text-center space-y-4 bg-[#0e1921] border-[#1d3a47]">
          <p className="text-sm text-[#BBBDBC]">No questions loaded. Click below to generate an authentic GATE question with AI.</p>
          <Button onClick={handleGenerateAiQuestion} variant="primary">
            <Sparkles className="w-4 h-4 mr-2" /> Generate AI Practice Question
          </Button>
        </Card>
      ) : (
        /* Question Card */
        <Card className="p-6 md:p-8 space-y-6 bg-[#0e1921] border-[#1d3a47]">
          <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-4 text-xs">
            <Badge variant="blue">{currentQ.source || "GATE Previous Years"}</Badge>
            <span className="text-[#869ab8]">Question {questionIdx + 1} of {questions.length}</span>
          </div>

          {/* Formatted Question Body */}
          <div className="pt-1">
            {renderQuestionContent(currentQ.question_text || currentQ.questionText)}
          </div>

          {/* Formatted Options with Badges */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#869ab8] px-1 tracking-wider uppercase">
              <span>Answer Choices</span>
              <span>Select One Option</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {(currentQ.options || ["Option A", "Option B", "Option C", "Option D"]).map((opt, idx) => {
                const rawText = typeof opt === 'string' ? opt : (opt.text || opt.label);
                const cleanText = rawText.replace(/^(\([A-D]\)|[A-D]\)|\b[A-D]\b[:.]?)\s*/i, '');
                const letter = String.fromCharCode(65 + idx);
                const isSelected = selectedOption === rawText || selectedOption === cleanText;

                let cardStyle = "border-[#1d3a47] hover:border-[#3892ad]/70 bg-[#080d12]/70 hover:bg-[#0e1c26]";
                let badgeStyle = "bg-[#142936] text-[#64c4e3] border-[#1d3a47]";
                
                if (isSelected) {
                  cardStyle = "border-[#3892ad] bg-[#142936]/70 shadow-lg shadow-[#245F73]/25 ring-1 ring-[#3892ad]/50";
                  badgeStyle = "bg-[#245F73] text-[#F2F0EF] border-[#64c4e3]";
                }

                if (isSubmitted && evalResult) {
                  const isThisCorrect = (evalResult.correct_answer === rawText || evalResult.correct_answer === cleanText);
                  if (isThisCorrect) {
                    cardStyle = "border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-950/30 ring-1 ring-emerald-500/50";
                    badgeStyle = "bg-emerald-500 text-[#080d12] font-black border-emerald-400";
                  } else if (isSelected && !evalResult.is_correct) {
                    cardStyle = "border-rose-500 bg-rose-500/10 shadow-lg shadow-rose-950/30 ring-1 ring-rose-500/50";
                    badgeStyle = "bg-rose-500 text-white font-black border-rose-400";
                  }
                }

                return (
                  <div
                    key={idx}
                    onClick={() => handleOptionSelect(rawText)}
                    className={`p-3.5 sm:p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between text-xs group ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 border transition-colors ${badgeStyle}`}>
                        {letter}
                      </span>
                      <span className="text-[#F2F0EF] font-medium leading-relaxed">
                        {renderFormattedText(cleanText)}
                      </span>
                    </div>

                    <div className="shrink-0 pl-2">
                      {isSubmitted && evalResult && (
                        (evalResult.correct_answer === rawText || evalResult.correct_answer === cleanText) ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (isSelected && !evalResult.is_correct) ? (
                          <XCircle className="w-5 h-5 text-rose-400" />
                        ) : null
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Explanation Box */}
          {isSubmitted && evalResult && (
            <div className={`p-5 rounded-2xl border shadow-xl text-xs space-y-3.5 transform-gpu transition-all ${
              evalResult.is_correct 
                ? 'bg-[#0a1820]/90 border-emerald-500/40 shadow-emerald-950/20' 
                : 'bg-[#121921]/90 border-[#3892ad]/40 shadow-[#245F73]/10'
            }`}>
              <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
                <span className="font-bold text-[#F2F0EF] flex items-center gap-2 text-sm">
                  <Sparkles className="w-4 h-4 text-[#64c4e3]" /> Detailed Solution & Explanation
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  evalResult.is_correct
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                }`}>
                  {evalResult.is_correct ? 'Correct Solution 🎉' : 'Concept Review 💡'}
                </span>
              </div>

              {formatExplanation(evalResult.explanation)}

              {evalResult.correct_answer && (
                <div className="mt-3 pt-3 border-t border-[#1d3a47]/80 flex items-center gap-2 text-xs">
                  <span className="text-[#869ab8] font-medium">Correct Answer:</span>
                  <strong className="text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                    {evalResult.correct_answer}
                  </strong>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400">Difficulty: <strong className="text-amber-500">{currentQ.difficulty || "Medium"}</strong></span>
            {!isSubmitted ? (
              <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Submitting...
                  </span>
                ) : (
                  "Submit Answer"
                )}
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
