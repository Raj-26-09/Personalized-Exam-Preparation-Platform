import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api';
import { 
  Users, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  GraduationCap, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  RefreshCw,
  Sparkles,
  X,
  Loader2
} from 'lucide-react';

export default function AdminStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [onboardingStatus, setOnboardingStatus] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const fetchStudents = async (targetPage = 1, currentSearch = search) => {
    setLoading(true);
    try {
      const res = await adminService.getStudents({
        page: targetPage,
        limit: 15,
        search: currentSearch.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        onboarding_status: onboardingStatus !== 'All' ? onboardingStatus : undefined,
        sort_by: sortBy
      });
      setStudents(res.students || []);
      setTotal(res.total || 0);
      setTotalPages(res.total_pages || 1);
      setPage(res.page || 1);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  // Real-time debounced live search & instant filter update: updates as you type without pressing Enter!
  useEffect(() => {
    if (search.trim()) {
      setIsSearching(true);
    }
    const timer = setTimeout(() => {
      fetchStudents(1, search);
    }, 250);

    return () => clearTimeout(timer);
  }, [search, category, onboardingStatus, sortBy]);

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    fetchStudents(1, search);
  };

  const handleClearSearch = () => {
    setSearch('');
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1d3a47]/60">
        <div>
          <h2 className="text-2xl font-extrabold text-[#F2F0EF] tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#64c4e3]" />
            <span>Student Management</span>
          </h2>
          <p className="text-xs text-[#869ab8] mt-0.5">
            Monitor registered learners, onboarding progression, and learning readiness.
          </p>
        </div>
        <div className="text-xs text-[#869ab8] bg-[#0e1921] px-3.5 py-1.5 rounded-xl border border-[#1d3a47] font-semibold">
          Total Learners: <strong className="text-[#F2F0EF]">{total}</strong>
        </div>
      </div>

      {/* 2. Controls & Live Search Bar */}
      <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Live Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
            {isSearching ? (
              <Loader2 className="w-4 h-4 text-[#64c4e3] animate-spin absolute left-3.5 top-3 pointer-events-none" />
            ) : (
              <Search className="w-4 h-4 text-[#869ab8] absolute left-3.5 top-3 pointer-events-none" />
            )}
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, college, exam..."
              className="w-full pl-10 pr-9 py-2 text-xs bg-[#080d12] rounded-xl border border-[#1d3a47] text-[#F2F0EF] placeholder-[#536b78] focus:outline-none focus:border-[#3892ad] transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-2.5 text-[#869ab8] hover:text-[#F2F0EF] p-0.5 rounded-full hover:bg-[#1d3a47]/60 transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Filter dropdowns */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#869ab8]">
              <span>Category:</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-[#080d12] text-[#F2F0EF] text-xs px-2.5 py-1.5 rounded-lg border border-[#1d3a47] focus:outline-none focus:border-[#3892ad]"
              >
                <option value="All">All Categories</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Not Assessed">Not Assessed</option>
              </select>
            </div>

            {/* Onboarding Status Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#869ab8]">
              <span>Onboarding:</span>
              <select
                value={onboardingStatus}
                onChange={(e) => setOnboardingStatus(e.target.value)}
                className="bg-[#080d12] text-[#F2F0EF] text-xs px-2.5 py-1.5 rounded-lg border border-[#1d3a47] focus:outline-none focus:border-[#3892ad]"
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#869ab8]">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#080d12] text-[#F2F0EF] text-xs px-2.5 py-1.5 rounded-lg border border-[#1d3a47] focus:outline-none focus:border-[#3892ad]"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>

            <button
              onClick={() => fetchStudents(1)}
              className="p-2 text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#080d12] hover:bg-[#142936] rounded-lg border border-[#1d3a47] transition-all cursor-pointer"
              title="Refresh table"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Students Table */}
      <div className="rounded-3xl bg-[#0e1921] border border-[#1d3a47] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1d3a47] bg-[#080d12]/50 text-[#869ab8] uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Selected Exam</th>
                <th className="py-3.5 px-4 text-center">Category</th>
                <th className="py-3.5 px-4 text-center">Onboarding</th>
                <th className="py-3.5 px-4 text-center">Activity</th>
                <th className="py-3.5 px-4">Registered</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3a47]/60">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#869ab8]">
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3892ad]"></div>
                      <span>Loading students...</span>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-[#869ab8]">
                    No students match the selected criteria.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const categoryBadgeColor = 
                    student.category === 'Beginner' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
                    student.category === 'Intermediate' ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' :
                    student.category === 'Advanced' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' :
                    'bg-slate-500/15 text-slate-400 border-slate-500/30';

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-[#142936]/40 transition-colors group"
                    >
                      {/* Name & Avatar */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-bold flex items-center justify-center text-xs border border-[#3892ad]/40 shrink-0">
                            {student.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-[#F2F0EF] block group-hover:text-[#64c4e3] transition-colors">
                              {student.full_name}
                            </span>
                            <span className="text-[10px] text-[#869ab8] block truncate max-w-[140px]">
                              {student.college_name || 'Individual Learner'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4 font-mono text-[#BBBDBC] text-[11px]">
                        {student.email}
                      </td>

                      {/* Exam */}
                      <td className="py-3 px-4">
                        <span className="text-[11px] text-[#F2F0EF] font-medium">
                          {student.selected_exam || 'GATE CSE 2026'}
                        </span>
                      </td>

                      {/* Category Badge */}
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${categoryBadgeColor}`}>
                          {student.category}
                        </span>
                      </td>

                      {/* Onboarding Status */}
                      <td className="py-3 px-4 text-center">
                        {student.onboarding_completed ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" /> Done
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </td>

                      {/* Activity */}
                      <td className="py-3 px-4 text-center text-[#869ab8] text-[11px]">
                        <span>{student.study_sessions_count} sessions</span>
                      </td>

                      {/* Registration Date */}
                      <td className="py-3 px-4 text-[#869ab8] text-[11px]">
                        {formatDate(student.created_at)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => navigate(`/admin/students/${student.id}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#245F73]/30 hover:bg-[#245F73] text-[#F2F0EF] text-[11px] font-bold border border-[#3892ad]/40 transition-all cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Pagination Footer */}
        <div className="p-4 border-t border-[#1d3a47] flex items-center justify-between text-xs text-[#869ab8]">
          <span>
            Showing Page <strong className="text-[#F2F0EF]">{page}</strong> of <strong className="text-[#F2F0EF]">{totalPages}</strong> ({total} total students)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchStudents(page - 1)}
              disabled={page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#1d3a47] bg-[#080d12] hover:bg-[#142936] text-[#F2F0EF] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchStudents(page + 1)}
              disabled={page >= totalPages || loading}
              className="p-1.5 rounded-lg border border-[#1d3a47] bg-[#080d12] hover:bg-[#142936] text-[#F2F0EF] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
