import React, { useState, useEffect } from 'react';
import { adminService, curriculumService, getMediaUrl } from '../../services/api';
import { 
  Library, 
  Search, 
  Filter, 
  ExternalLink, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  Power,
  X,
  Loader2,
  Download
} from 'lucide-react';

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All');
  const [resourceType, setResourceType] = useState('All');
  const [togglingId, setTogglingId] = useState(null);

  const fetchResources = async (targetPage = 1, currentSearch = search) => {
    setLoading(true);
    try {
      const res = await adminService.getResources({
        page: targetPage,
        limit: 15,
        search: currentSearch.trim() || undefined,
        level: level !== 'All' ? level : undefined,
        resource_type: resourceType !== 'All' ? resourceType : undefined,
      });
      setResources(res.resources || []);
      setTotal(res.total || 0);
      setTotalPages(res.total_pages || 1);
      setPage(res.page || 1);
    } catch (err) {
      console.error("Failed to load resources:", err);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  // Real-time debounced live search as you type!
  useEffect(() => {
    if (search.trim()) {
      setIsSearching(true);
    }
    const timer = setTimeout(() => {
      fetchResources(1, search);
    }, 250);

    return () => clearTimeout(timer);
  }, [search, level, resourceType]);

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    fetchResources(1, search);
  };

  const handleClearSearch = () => {
    setSearch('');
  };

  const handleToggleStatus = async (resourceId) => {
    setTogglingId(resourceId);
    try {
      const res = await adminService.toggleResourceStatus(resourceId);
      setResources(prev => prev.map(r => 
        r.id === resourceId ? { ...r, is_active: res.is_active } : r
      ));
    } catch (err) {
      console.error("Failed to toggle status:", err);
    } finally {
      setTogglingId(null);
    }
  };

  const [downloadingId, setDownloadingId] = useState(null);

  const handleDownloadPdf = async (paper) => {
    if (!paper) return;
    const paperId = paper.id;
    setDownloadingId(paperId || 'active');
    const rawName = paper.title || paper.resource_name || 'Question_Paper';
    const filename = `${rawName.replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`;

    try {
      const downloadUrl = paper.id 
        ? curriculumService.getQuestionPaperDownloadUrl(paper.id) 
        : getMediaUrl(paper.url);

      const res = await fetch(downloadUrl);
      if (!res.ok) throw new Error(`Download response status: ${res.status}`);
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.style.display = 'none';
      link.href = blobUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(blobUrl);
      document.body.removeChild(link);
    } catch (err) {
      console.error("Direct download failed, falling back to direct navigation:", err);
      const fallbackUrl = paper.id 
        ? curriculumService.getQuestionPaperDownloadUrl(paper.id) 
        : getMediaUrl(paper.url);
      const link = document.createElement('a');
      link.href = fallbackUrl;
      link.setAttribute('download', filename);
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1d3a47]/60">
        <div>
          <h2 className="text-2xl font-extrabold text-[#F2F0EF] tracking-tight flex items-center gap-2.5">
            <Library className="w-6 h-6 text-[#64c4e3]" />
            <span>Learning Resources Management</span>
          </h2>
          <p className="text-xs text-[#869ab8] mt-0.5">
            Catalog of curated learning materials, textbooks, video lectures, and practice papers.
          </p>
        </div>
        <div className="text-xs text-[#869ab8] bg-[#0e1921] px-3.5 py-1.5 rounded-xl border border-[#1d3a47] font-semibold">
          Total Resources: <strong className="text-[#F2F0EF]">{total}</strong>
        </div>
      </div>

      {/* 2. Controls & Search */}
      <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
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
              placeholder="Search by resource, topic, or platform..."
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

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Level Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#869ab8]">
              <span>Level:</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="bg-[#080d12] text-[#F2F0EF] text-xs px-2.5 py-1.5 rounded-lg border border-[#1d3a47] focus:outline-none focus:border-[#3892ad]"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-1.5 text-xs text-[#869ab8]">
              <span>Type:</span>
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
                className="bg-[#080d12] text-[#F2F0EF] text-xs px-2.5 py-1.5 rounded-lg border border-[#1d3a47] focus:outline-none focus:border-[#3892ad]"
              >
                <option value="All">All Types</option>
                <option value="QUESTION_PAPER">Question Papers (PYQ)</option>
                <option value="Video">Video Lectures</option>
                <option value="Book">Textbooks</option>
                <option value="Article">Articles & Notes</option>
                <option value="Practice">Practice Exercises</option>
              </select>
            </div>

            <button
              onClick={() => fetchResources(1)}
              className="p-2 text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#080d12] hover:bg-[#142936] rounded-lg border border-[#1d3a47] transition-all cursor-pointer"
              title="Refresh resources"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Resources Table */}
      <div className="rounded-3xl bg-[#0e1921] border border-[#1d3a47] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1d3a47] bg-[#080d12]/50 text-[#869ab8] uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3.5 px-4">Resource</th>
                <th className="py-3.5 px-4">Platform</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Level</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3a47]/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#869ab8]">
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3892ad]"></div>
                      <span>Loading resources...</span>
                    </div>
                  </td>
                </tr>
              ) : resources.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-[#869ab8]">
                    No resources found matching filter criteria.
                  </td>
                </tr>
              ) : (
                resources.map((r) => (
                  <tr key={r.id} className="hover:bg-[#142936]/40 transition-colors">
                    {/* Resource Name */}
                    <td className="py-3 px-4 font-semibold text-[#F2F0EF] max-w-xs">
                      {(() => {
                        const fullUrl = getMediaUrl(r.url);
                        const isPdf = r.url?.toLowerCase().endsWith('.pdf') || r.resource_type === 'QUESTION_PAPER' || r.url?.includes('/media/');
                        if (isPdf && fullUrl) {
                          return (
                            <a
                              href={fullUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-left font-semibold text-[#F2F0EF] hover:text-[#64c4e3] transition-colors truncate block w-full cursor-pointer group/title"
                              title="Click to open in clean full-screen tab (smooth & lag-free)"
                            >
                              <span className="truncate">{r.resource_name}</span>
                            </a>
                          );
                        }
                        return (
                          <div className="truncate" title={r.resource_name}>
                            {r.resource_name}
                          </div>
                        );
                      })()}
                      <span className="text-[10px] text-[#869ab8] block truncate">
                        {r.topic}
                      </span>
                    </td>

                    {/* Platform */}
                    <td className="py-3 px-4 text-[#BBBDBC]">
                      {r.platform}
                    </td>

                    {/* Subject */}
                    <td className="py-3 px-4 text-[#64c4e3] font-medium">
                      {r.subject}
                    </td>

                    {/* Level */}
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-semibold text-[#869ab8] bg-[#080d12] px-2 py-0.5 rounded-full border border-[#1d3a47]">
                        {r.level}
                      </span>
                    </td>

                    {/* Type */}
                    <td className="py-3 px-4 text-[#BBBDBC]">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                        r.resource_type === 'QUESTION_PAPER' 
                          ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                          : 'bg-[#14232e] text-[#BBBDBC] border border-[#1d3a47]'
                      }`}>
                        {r.resource_type === 'QUESTION_PAPER' ? 'Question Paper' : r.resource_type}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        r.is_active 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {r.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      {(() => {
                        const fullUrl = getMediaUrl(r.url);
                        const isPdf = r.url?.toLowerCase().endsWith('.pdf') || r.resource_type === 'QUESTION_PAPER' || r.url?.includes('/media/');
                        const isDownloading = downloadingId === r.id;

                        return (
                          <div className="inline-flex items-center gap-1.5">
                            {/* 1. Open in full native tab (100% lag-free, no modal popup) */}
                            {fullUrl && (
                              <a
                                href={fullUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-xl text-[#869ab8] hover:text-[#64c4e3] hover:bg-[#245F73]/30 border border-transparent hover:border-[#3892ad]/40 transition-all"
                                title={isPdf ? "Open Question Paper in full tab" : "Visit resource URL"}
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}

                            {/* 2. Direct Download Button for Question Papers */}
                            {isPdf && (
                              <button
                                onClick={() => handleDownloadPdf(r)}
                                disabled={isDownloading}
                                className="p-2 rounded-xl text-[#869ab8] hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 transition-all cursor-pointer disabled:opacity-50"
                                title="Download PDF directly to your device"
                              >
                                {isDownloading ? (
                                  <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                                ) : (
                                  <Download className="w-4 h-4" />
                                )}
                              </button>
                            )}

                            {/* 3. Status toggle */}
                            <button
                              onClick={() => handleToggleStatus(r.id)}
                              disabled={togglingId === r.id}
                              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                                r.is_active 
                                  ? 'text-rose-400 border-rose-500/30 hover:bg-rose-500/10' 
                                  : 'text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10'
                              }`}
                              title={r.is_active ? "Deactivate resource" : "Activate resource"}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Pagination Footer */}
        <div className="p-4 border-t border-[#1d3a47] flex items-center justify-between text-xs text-[#869ab8]">
          <span>
            Page <strong className="text-[#F2F0EF]">{page}</strong> of <strong className="text-[#F2F0EF]">{totalPages}</strong> ({total} resources)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchResources(page - 1)}
              disabled={page <= 1 || loading}
              className="p-1.5 rounded-lg border border-[#1d3a47] bg-[#080d12] hover:bg-[#142936] text-[#F2F0EF] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchResources(page + 1)}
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
