import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/api';
import { 
  BookOpen, 
  Layers, 
  ChevronDown, 
  ChevronRight, 
  FileText, 
  Clock, 
  Sparkles,
  Library,
  GraduationCap,
  Search,
  X
} from 'lucide-react';

export default function AdminContent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadCurriculum() {
      setLoading(true);
      try {
        const res = await adminService.getContent();
        setData(res);
        // Expand first subject by default
        if (res?.curriculum?.[0]?.subjects?.[0]?.id) {
          setExpandedSubjects({ [res.curriculum[0].subjects[0].id]: true });
        }
      } catch (err) {
        console.error("Failed to load curriculum:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCurriculum();
  }, []);

  // When search query is entered, auto-expand matching subjects for immediate visibility
  useEffect(() => {
    if (search.trim() && data?.curriculum) {
      const q = search.trim().toLowerCase();
      const newExpanded = {};
      data.curriculum.forEach(exam => {
        exam.subjects?.forEach(sub => {
          const matches = sub.name.toLowerCase().includes(q) || 
            sub.topics?.some(t => t.name.toLowerCase().includes(q));
          if (matches) {
            newExpanded[sub.id] = true;
          }
        });
      });
      setExpandedSubjects(newExpanded);
    }
  }, [search, data]);

  const filteredCurriculum = useMemo(() => {
    if (!data?.curriculum) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.curriculum;

    return data.curriculum.map(exam => {
      const filteredSubjects = (exam.subjects || [])
        .map(sub => {
          const subjectMatches = sub.name.toLowerCase().includes(q);
          const filteredTopics = (sub.topics || []).filter(t => 
            subjectMatches || 
            t.name.toLowerCase().includes(q) || 
            (t.difficulty && t.difficulty.toLowerCase().includes(q))
          );

          if (filteredTopics.length > 0 || subjectMatches) {
            return {
              ...sub,
              topics: filteredTopics.length > 0 ? filteredTopics : sub.topics,
              matchedCount: filteredTopics.length
            };
          }
          return null;
        })
        .filter(Boolean);

      return {
        ...exam,
        subjects: filteredSubjects
      };
    });
  }, [data, search]);

  const toggleSubject = (subjectId) => {
    setExpandedSubjects(prev => ({
      ...prev,
      [subjectId]: !prev[subjectId]
    }));
  };

  const totalFilteredTopics = useMemo(() => {
    return filteredCurriculum.reduce((acc, exam) => {
      return acc + (exam.subjects || []).reduce((sAcc, sub) => sAcc + (sub.topics?.length || 0), 0);
    }, 0);
  }, [filteredCurriculum]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1d3a47]/60">
        <div>
          <h2 className="text-2xl font-extrabold text-[#F2F0EF] tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#64c4e3]" />
            <span>Curriculum & Content Management</span>
          </h2>
          <p className="text-xs text-[#869ab8] mt-0.5">
            Structured hierarchy of exams, subjects, syllabus topics, and learning materials.
          </p>
        </div>

        {/* Live Search and Metric Badges */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#869ab8] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topics or subjects..."
              className="w-full pl-9 pr-9 py-2 text-xs bg-[#0e1921] rounded-xl border border-[#1d3a47] text-[#F2F0EF] placeholder-[#536b78] focus:outline-none focus:border-[#3892ad] transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2.5 text-[#869ab8] hover:text-[#F2F0EF] p-0.5 rounded-full hover:bg-[#1d3a47]/60 transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {data && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[#869ab8]">
              <span className="bg-[#0e1921] px-3 py-1.5 rounded-xl border border-[#1d3a47]">
                {data.total_exams} Exam
              </span>
              <span className="bg-[#0e1921] px-3 py-1.5 rounded-xl border border-[#1d3a47]">
                {data.total_subjects} Subjects
              </span>
              <span className="bg-[#0e1921] px-3 py-1.5 rounded-xl border border-[#1d3a47] text-[#64c4e3]">
                {search ? `${totalFilteredTopics} Matches` : `${data.total_topics} Topics`}
              </span>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#3892ad]"></div>
          <span className="text-xs text-[#869ab8]">Indexing curriculum hierarchy...</span>
        </div>
      ) : filteredCurriculum.length > 0 && totalFilteredTopics > 0 ? (
        <div className="space-y-6">
          {filteredCurriculum.map(exam => (
            <div key={exam.id} className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#1d3a47]/70">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#245F73]/30 rounded-2xl border border-[#3892ad]/40 text-[#64c4e3]">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#F2F0EF]">{exam.name}</h3>
                    <p className="text-xs text-[#869ab8]">{exam.description || 'Full syllabus for GATE CSE'}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#64c4e3] bg-[#245F73]/20 px-3 py-1 rounded-xl border border-[#3892ad]/30">
                  {exam.code}
                </span>
              </div>

              {/* Subject Accordions */}
              <div className="space-y-3">
                {exam.subjects.map(subject => {
                  const isExpanded = !!expandedSubjects[subject.id];
                  return (
                    <div
                      key={subject.id}
                      className="rounded-2xl bg-[#080d12]/70 border border-[#1d3a47] overflow-hidden transition-all"
                    >
                      <button
                        onClick={() => toggleSubject(subject.id)}
                        className="w-full p-4 flex items-center justify-between hover:bg-[#142936]/40 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3">
                          <Layers className="w-4 h-4 text-[#64c4e3]" />
                          <span className="text-sm font-bold text-[#F2F0EF]">{subject.name}</span>
                          <span className="text-[10px] text-[#869ab8] bg-[#0e1921] px-2 py-0.5 rounded-full border border-[#1d3a47]">
                            {subject.topics.length} topics
                          </span>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-[#869ab8]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[#869ab8]" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="p-4 border-t border-[#1d3a47]/80 bg-[#0e1921]/40 space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {subject.topics.map(topic => (
                              <div
                                key={topic.id}
                                className="p-3 rounded-xl bg-[#080d12] border border-[#1d3a47] flex items-center justify-between text-xs"
                              >
                                <div className="space-y-0.5 min-w-0 pr-2">
                                  <span className="font-semibold text-[#F2F0EF] block truncate">
                                    {topic.name}
                                  </span>
                                  <div className="flex items-center gap-2 text-[10px] text-[#869ab8]">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3 text-[#64c4e3]" /> {topic.estimated_hours} hrs
                                    </span>
                                    <span>•</span>
                                    <span>Weight: {topic.weightage}%</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#14232e] text-[#BBBDBC] border border-[#1d3a47]">
                                    {topic.difficulty}
                                  </span>
                                  <span className="text-[10px] text-[#869ab8] flex items-center gap-1">
                                    <Library className="w-3 h-3 text-cyan-400" />
                                    {topic.resources_count}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-3">
          <BookOpen className="w-8 h-8 text-[#869ab8] mx-auto opacity-50" />
          <p className="text-sm text-[#F2F0EF] font-semibold">No syllabus topics found</p>
          <p className="text-xs text-[#869ab8]">
            No topics matched "{search}". Try searching for another topic name or subject.
          </p>
          <button
            onClick={() => setSearch('')}
            className="text-xs text-[#64c4e3] hover:underline font-medium"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}
