import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStudent } from '../context/StudentContext';
import { curriculumService } from '../services/api';
import { 
  Library, 
  Search, 
  Bookmark, 
  Star, 
  Clock, 
  ExternalLink,
  Video,
  FileText,
  BookOpen,
  CheckSquare,
  GraduationCap,
  Download,
  Eye,
  Sparkles,
  X
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

function categorizeResource(r) {
  const type = (r.resource_type || r.type || '').toLowerCase();
  const name = (r.resource_name || r.title || '').toLowerCase();
  const platform = (r.platform || '').toLowerCase();

  const matchedCategories = ['ALL'];

  // Videos
  if (type === 'video' || name.includes('video') || name.includes('lecture') || platform.includes('youtube')) {
    matchedCategories.push('Videos');
  }

  // Courses (NPTEL mapped full courses, comprehensive series/playlists)
  if (
    platform.includes('nptel') || 
    name.includes('course') || 
    name.includes('series') || 
    name.includes('playlist') || 
    platform.includes('gate smashers') ||
    platform.includes('neso academy')
  ) {
    matchedCategories.push('Courses');
  }

  // Notes & Articles
  if (
    type === 'article' || 
    type === 'notes' || 
    name.includes('notes') || 
    name.includes('tutorial') || 
    platform.includes('geeksforgeeks') || 
    platform.includes('tutorialspoint') || 
    name.includes('cheat sheet')
  ) {
    matchedCategories.push('Notes');
  }

  // Books
  if (type === 'book' || name.includes('book') || name.includes('textbook') || name.includes('edition')) {
    matchedCategories.push('Books');
  }

  // Fallback: If no specific category matched other than ALL
  if (matchedCategories.length === 1) {
    if (type === 'video') matchedCategories.push('Videos');
    else if (type === 'book') matchedCategories.push('Books');
    else matchedCategories.push('Notes');
  }

  return matchedCategories;
}

export default function Resources() {
  const { selectedExam, toggleResourceBookmark, addToast } = useStudent();
  const [resourcesList, setResourcesList] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [viewingPaper, setViewingPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['ALL', 'Notes', 'Videos', 'PYQs', 'Books', 'Courses'];

  // Extract clean exam code/name e.g. "GATE CSE"
  const rawExamTitle = selectedExam?.name || selectedExam?.title || 'GATE CSE';
  const examName = rawExamTitle.replace(/\s*\b(19\d\d|20\d\d)\b/g, '').trim() || 'GATE CSE';

  const loadApiResources = async () => {
    setLoading(true);
    setError('');
    try {
      // Concurrently fetch general curriculum resources and official question papers
      const [generalData, pyqData] = await Promise.allSettled([
        curriculumService.getAllResources(600),
        curriculumService.getQuestionPapers(examName)
      ]);

      if (generalData.status === 'fulfilled') {
        const list = Array.isArray(generalData.value) ? generalData.value : [];
        // Filter out QUESTION_PAPER from general topic resources if any, and hide inactive resources from students
        const topicResources = list.filter(r => (r.resource_type || '').toUpperCase() !== 'QUESTION_PAPER' && r.is_active !== false);
        const mapped = topicResources.map(r => {
          const cats = categorizeResource(r);
          const displayType = r.resource_type || (
            cats.includes('Videos') ? 'Video' :
            cats.includes('Books') ? 'Book' : 'Notes'
          );

          return {
            id: r.id,
            title: r.resource_name || r.title || 'Curriculum Resource',
            type: displayType,
            categories: cats,
            platform: r.platform || 'GATE Prep',
            subject: r.subject_name || 'Computer Science',
            difficulty: r.level || r.difficulty || 'Medium',
            duration: displayType === 'Video' ? '45 mins' : displayType === 'Book' ? 'Reference Book' : '15 min read',
            rating: 4.8,
            bookmarked: false,
            description: `Curated learning resource for ${r.platform || 'GATE CSE Prep'}.`,
            url: r.url || '#',
            is_active: r.is_active
          };
        });
        setResourcesList(mapped);
      }

      if (pyqData.status === 'fulfilled') {
        const papers = Array.isArray(pyqData.value) ? pyqData.value : [];
        setQuestionPapers(papers.filter(p => p.is_active !== false));
      }
    } catch (err) {
      const msg = err.message || 'Failed to load resources from backend.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApiResources();
  }, [examName]);

  // Close PDF modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setViewingPaper(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sort Question Papers: latest year first, taking latest up to 10
  const sortedPapers = [...questionPapers]
    .filter(p => p.is_active !== false)
    .sort((a, b) => (b.year || 0) - (a.year || 0))
    .slice(0, 10);

  // Search in Question Papers
  const filteredPapers = sortedPapers.filter(paper => {
    if (paper.is_active === false) return false;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (paper.resource_name || '').toLowerCase().includes(q) ||
      String(paper.year || '').includes(q) ||
      (paper.file_name || '').toLowerCase().includes(q)
    );
  });

  // Filter general resources
  const filteredResources = resourcesList.filter(res => {
    if (res.is_active === false) return false;
    const matchesCategory = activeCategory === 'ALL' || (res.categories && res.categories.includes(activeCategory));
    const matchesSearch = (res.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (res.subject || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (res.platform || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Accurate Category Counts
  const categoryCounts = categories.reduce((acc, cat) => {
    if (cat === 'ALL') {
      acc[cat] = resourcesList.length + sortedPapers.length;
    } else if (cat === 'PYQs') {
      acc[cat] = sortedPapers.length;
    } else {
      acc[cat] = resourcesList.filter(r => r.categories && r.categories.includes(cat)).length;
    }
    return acc;
  }, {});

  const handleOpenLink = (res) => {
    if (res.url && res.url !== '#') {
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } else {
      addToast(`Opening resource: "${res.title}"`, 'info');
    }
  };

  const handleViewPdf = (paper) => {
    if (!paper.url) {
      addToast('PDF file URL not available.', 'error');
      return;
    }
    setViewingPaper(paper);
  };

  const handleDownloadPdf = (paper) => {
    const downloadUrl = curriculumService.getQuestionPaperDownloadUrl(paper.id);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', `${examName.replace(/\s+/g, '_')}_${paper.year || 'Paper'}_Question_Paper.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast(`Downloading ${examName} ${paper.year || ''} Question Paper`, 'info');
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'Videos': return <Video className="w-3.5 h-3.5" />;
      case 'Notes': return <FileText className="w-3.5 h-3.5" />;
      case 'PYQs': return <CheckSquare className="w-3.5 h-3.5" />;
      case 'Books': return <BookOpen className="w-3.5 h-3.5" />;
      case 'Courses': return <GraduationCap className="w-3.5 h-3.5" />;
      default: return <Library className="w-3.5 h-3.5" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] }}
      className="space-y-6 pb-8 text-[#F2F0EF]"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={Library}>RESOURCE LIBRARY</Badge>
          <h1 className="text-2xl font-extrabold text-[#F2F0EF] mt-1 tracking-tight">
            Curated {examName} Study Resources
          </h1>
          <p className="text-xs text-[#BBBDBC]">
            Excel-seeded notes, masterclass videos, textbooks, and official question paper PDFs.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#869ab8] absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder={activeCategory === 'PYQs' ? "Search question papers by year..." : "Search resources..."}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9 pr-9 py-2 text-xs rounded-xl bg-[#0e1921] border border-[#1d3a47] text-[#F2F0EF] placeholder-[#869ab8] focus:outline-none focus:border-[#3892ad] w-64 sm:w-72 transition-colors shadow-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-[#869ab8] hover:text-[#F2F0EF] p-0.5 rounded-full hover:bg-[#1d3a47]/60 transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs Bar with Live Item Counts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold scrollbar-none">
        {categories.map(cat => {
          const count = categoryCounts[cat] || 0;
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer transform-gpu ${
                isActive
                  ? 'bg-[#245F73] text-[#F2F0EF] font-bold shadow-md shadow-[#245F73]/25 border border-[#3892ad]/50'
                  : 'bg-[#0e1921] border border-[#1d3a47] text-[#BBBDBC] hover:text-[#F2F0EF] hover:border-[#3892ad]/40 hover:bg-[#112330]/50'
              }`}
            >
              {getCategoryIcon(cat)}
              <span>{cat}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                isActive ? 'bg-[#3892ad]/40 text-[#F2F0EF]' : 'bg-[#080d12] text-[#869ab8]'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-52 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/60" />
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center space-y-4 bg-[#0e1921] border border-rose-500/30 rounded-2xl">
          <p className="text-sm font-semibold text-rose-400">{error}</p>
          <Button variant="primary" size="sm" onClick={loadApiResources}>
            Retry Loading Resources
          </Button>
        </div>
      ) : activeCategory === 'PYQs' ? (
        /* ── PYQs Category: Latest Question Paper PDFs ── */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-row sm:items-center justify-between gap-2 pb-1 border-b border-[#1d3a47]/40">
            <div>
              <h2 className="text-base font-bold text-[#F2F0EF] tracking-tight">
                Latest {sortedPapers.length > 0 ? `${Math.min(10, sortedPapers.length)} ` : ''}{examName} Question Papers
              </h2>
              <p className="text-xs text-[#BBBDBC]">
                Official previous year question papers with answer keys, hosted on PrepAI.
              </p>
            </div>
            {sortedPapers.length > 0 && (
              <span className="text-[11px] font-semibold text-[#869ab8] self-start sm:self-auto">
                Showing {filteredPapers.length} of {sortedPapers.length} papers
              </span>
            )}
          </div>

          {filteredPapers.length === 0 ? (
            <div className="p-12 text-center space-y-3 bg-[#0e1921] border border-[#1d3a47] rounded-3xl">
              <FileText className="w-10 h-10 text-[#3892ad] mx-auto opacity-70" />
              <h3 className="text-base font-bold text-[#F2F0EF]">
                No previous year papers available yet.
              </h3>
              <p className="text-xs text-[#BBBDBC]">
                Question papers will appear here when they are added.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPapers.map((paper, index) => {
                const isLatest = index === 0;
                return (
                  <div 
                    key={paper.id} 
                    className="p-5 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 hover:border-[#3892ad]/60 hover:bg-[#112330]/50 transition-all duration-200 space-y-3.5 flex flex-col justify-between shadow-lg group transform-gpu"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isLatest && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 tracking-wider">
                              LATEST
                            </span>
                          )}
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-[#245F73]/30 text-[#64c4e3] border border-[#3892ad]/35">
                            PDF • {paper.year || 'Exam Paper'}
                          </span>
                          {paper.file_size && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#080d12] text-[#869ab8] border border-[#1d3a47]">
                              {paper.file_size}
                            </span>
                          )}
                        </div>

                        <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <FileText className="w-4 h-4" />
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-base text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors leading-snug">
                          {examName} {paper.year}
                        </h4>
                        <p className="text-xs text-[#BBBDBC] mt-0.5 font-medium">
                          Previous Year Question Paper
                        </p>
                        <p className="text-[11px] text-[#869ab8] mt-2 flex items-center gap-2">
                          <span>3 Hours</span>
                          <span>•</span>
                          <span>65 Questions</span>
                          <span>•</span>
                          <span>100 Marks</span>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#1d3a47]/70">
                      <button
                        onClick={() => handleViewPdf(paper)}
                        className="py-2 px-3 rounded-xl text-xs font-bold text-[#F2F0EF] bg-[#080d12]/90 hover:bg-[#245F73] border border-[#1d3a47] hover:border-[#3892ad]/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm group/btn"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#64c4e3]" />
                        <span>View PDF</span>
                      </button>
                      <button
                        onClick={() => handleDownloadPdf(paper)}
                        className="py-2 px-3 rounded-xl text-xs font-bold text-[#F2F0EF] bg-[#245F73] hover:bg-[#2c748c] border border-[#3892ad]/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm group/btn"
                      >
                        <Download className="w-3.5 h-3.5 text-[#F2F0EF]" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-[#0e1921] border border-[#1d3a47] rounded-3xl">
          <Library className="w-10 h-10 text-[#3892ad] mx-auto opacity-70" />
          <h3 className="text-base font-bold text-[#F2F0EF]">No resources found</h3>
          <p className="text-xs text-[#BBBDBC]">Try clearing your search query or selecting another category.</p>
          <button
            onClick={() => { setActiveCategory('ALL'); setSearchQuery(''); }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#245F73] text-[#F2F0EF] hover:bg-[#2c748c] transition-colors cursor-pointer shadow-md"
          >
            Show All Resources
          </button>
        </div>
      ) : (
        /* ── General Resources Cards Grid (ALL, Notes, Videos, Books, Courses) ── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map(res => (
            <div 
              key={res.id} 
              className="p-5 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 hover:border-[#3892ad]/60 hover:bg-[#112330]/50 transition-all duration-200 space-y-3.5 flex flex-col justify-between shadow-lg group transform-gpu"
            >
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-[#245F73]/30 text-[#64c4e3] border border-[#3892ad]/35">
                      {res.type}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#080d12] text-[#869ab8] border border-[#1d3a47]">
                      {res.platform}
                    </span>
                  </div>

                  <button
                    onClick={() => toggleResourceBookmark(res.id)}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      res.bookmarked
                        ? 'text-amber-400 bg-amber-500/15'
                        : 'text-[#869ab8] hover:text-[#F2F0EF]'
                    }`}
                    title={res.bookmarked ? 'Remove Bookmark' : 'Save Bookmark'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${res.bookmarked ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors leading-snug line-clamp-2">
                    {res.title}
                  </h4>
                  <p className="text-[11px] text-[#BBBDBC] mt-1 line-clamp-2 leading-relaxed">
                    {res.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#1d3a47]/70">
                <div className="flex items-center justify-between text-[11px] text-[#869ab8]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#3892ad]" />
                    {res.duration}
                  </span>
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Star className="w-3 h-3 fill-amber-400" />
                    {res.rating}
                  </span>
                </div>

                <button
                  onClick={() => handleOpenLink(res)}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold text-[#F2F0EF] bg-[#080d12]/90 hover:bg-[#245F73] border border-[#1d3a47] hover:border-[#3892ad]/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm group/btn"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#64c4e3] group-hover/btn:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── In-App Question Paper PDF Viewer Modal ── */}
      {viewingPaper && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setViewingPaper(null)}
        >
          <div 
            className="relative w-full max-w-5xl h-[92vh] bg-[#0e1921] border border-[#245F73] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#0a1218] border-b border-[#1d3a47]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/25">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#F2F0EF] leading-snug">
                    {examName} {viewingPaper.year} Question Paper
                  </h3>
                  <p className="text-[11px] text-[#BBBDBC] flex items-center gap-2">
                    <span>Official PrepAI Paper</span>
                    <span>•</span>
                    <span>PDF Document</span>
                    {viewingPaper.file_size && (
                      <>
                        <span>•</span>
                        <span className="text-[#64c4e3] font-semibold">{viewingPaper.file_size}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={curriculumService.getQuestionPaperViewUrl(viewingPaper.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#112330] hover:bg-[#1d3a47] text-[#64c4e3] border border-[#245F73]/50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in New Tab</span>
                </a>
                <button
                  onClick={() => handleDownloadPdf(viewingPaper)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#245F73] hover:bg-[#2c748c] text-[#F2F0EF] transition-colors cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download PDF</span>
                </button>
                <button
                  onClick={() => setViewingPaper(null)}
                  className="p-1.5 rounded-xl bg-[#112330] hover:bg-rose-500/20 text-[#BBBDBC] hover:text-rose-400 transition-colors cursor-pointer ml-1"
                  title="Close Viewer (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Embedded Native PDF Viewer */}
            <div className="flex-1 w-full h-full bg-[#080d12] relative overflow-hidden">
              <iframe
                src={`${curriculumService.getQuestionPaperViewUrl(viewingPaper.url)}#toolbar=1`}
                className="w-full h-full border-none"
                title={`${examName} ${viewingPaper.year} Question Paper`}
              />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
