import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/api';
import { 
  Activity, 
  ShieldCheck, 
  Users, 
  Sparkles, 
  Power, 
  Clock, 
  RefreshCw,
  Search,
  X
} from 'lucide-react';

export default function AdminActivity() {
  const [activities, setActivities] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const res = await adminService.getActivity();
      setActivities(res.activities || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error("Failed to load activities:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const getRelativeTime = (isoString) => {
    if (!isoString) return 'Recently';
    const date = new Date(isoString);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} minutes ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hours ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)} days ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredActivities = useMemo(() => {
    return activities.filter(act => {
      if (filter === 'admin' && act.role !== 'admin') return false;
      if (filter === 'student' && act.role !== 'student') return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchActor = (act.actor || '').toLowerCase().includes(q);
        const matchAction = (act.action || '').toLowerCase().includes(q);
        const matchTarget = (act.target_type || '').toLowerCase().includes(q);
        const matchDetails = act.details ? JSON.stringify(act.details).toLowerCase().includes(q) : false;
        return matchActor || matchAction || matchTarget || matchDetails;
      }
      return true;
    });
  }, [activities, filter, search]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1d3a47]/60">
        <div>
          <h2 className="text-2xl font-extrabold text-[#F2F0EF] tracking-tight flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-[#64c4e3]" />
            <span>Platform Activity & Audit Logs</span>
          </h2>
          <p className="text-xs text-[#869ab8] mt-0.5">
            Chronological audit trail of administrator operations and student learning events.
          </p>
        </div>

        {/* Search & Filter controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Live Search Input */}
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-[#869ab8] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, action, target..."
              className="w-full pl-9 pr-9 py-1.5 text-xs bg-[#0e1921] rounded-xl border border-[#1d3a47] text-[#F2F0EF] placeholder-[#536b78] focus:outline-none focus:border-[#3892ad] transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2 text-[#869ab8] hover:text-[#F2F0EF] p-0.5 rounded-full hover:bg-[#1d3a47]/60 transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter buttons */}
          <div className="flex items-center gap-1 bg-[#0e1921] p-1 rounded-xl border border-[#1d3a47]">
            {['all', 'admin', 'student'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition-all ${
                  filter === f
                    ? 'bg-[#245F73] text-[#F2F0EF] shadow-md'
                    : 'text-[#869ab8] hover:text-[#F2F0EF]'
                }`}
              >
                {f === 'all' ? 'All' : f}
              </button>
            ))}
            <button
              onClick={fetchActivities}
              className="p-1.5 text-[#869ab8] hover:text-[#F2F0EF] transition-colors"
              title="Refresh logs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Timeline List */}
      <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3892ad]"></div>
            <span className="text-xs text-[#869ab8]">Retrieving audit trail...</span>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#869ab8] space-y-2">
            <p>No activity logs match the selected filter or search criteria.</p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-xs text-[#64c4e3] hover:underline font-medium"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredActivities.map((act) => {
              const isAdmin = act.role === 'admin';
              return (
                <div
                  key={act.id}
                  className="p-4 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47] flex items-start justify-between gap-4 text-xs hover:border-[#3892ad]/40 transition-all"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                      isAdmin 
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' 
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#F2F0EF]">{act.action}</span>
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase ${
                          isAdmin 
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                            : 'bg-[#245F73]/25 text-[#64c4e3] border border-[#3892ad]/35'
                        }`}>
                          {act.role}
                        </span>
                      </div>
                      <p className="text-[#BBBDBC] truncate">
                        Actor: <strong className="text-[#F2F0EF]">{act.actor}</strong>
                        {act.target_type && (
                          <span className="text-[#869ab8]"> • Target: {act.target_type}</span>
                        )}
                      </p>
                      {act.details && (
                        <p className="text-[11px] text-[#869ab8] font-mono">
                          {JSON.stringify(act.details)}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] text-[#869ab8] shrink-0 font-mono">
                    {getRelativeTime(act.timestamp)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
